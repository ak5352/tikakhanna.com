<?php

// Deploy webhook for DreamHost. It pulls main, installs Node and the packages when they are missing or have changed,
// builds the site and copies it here, to the web root. A failed build leaves the site as it was.
//
//   curl "https://tikakhanna.com/deploy.php"        # deploy
//   curl "https://tikakhanna.com/deploy.php?log"    # output of the last deploy

chdir(__DIR__);
header('Content-Type: text/plain; charset=utf-8');

if (isset($_GET['log'])) {
    @readfile('.deploy/deploy.log') || print("No deploy yet.\n");
    exit;
}

// GitHub hangs up after 10 seconds, and the deploy carries on.
ignore_user_abort(true);
set_time_limit(0);

@mkdir('.deploy');
file_put_contents('.deploy/.htaccess', "Require all denied\n");

$steps = <<<'BASH'
set -x
git fetch origin main
git reset --hard FETCH_HEAD
if [ "$(cat .deploy/commit)" = "$(git rev-parse HEAD)" ]; then echo "Already deployed."; exit; fi

node=node-v24.24.0-linux-x64
if [ ! -d ".deploy/$node" ]; then
  rm -rf .deploy/new && mkdir .deploy/new
  curl -fsSL "https://nodejs.org/dist/v24.24.0/$node.tar.gz" | tar -xz -C .deploy/new
  mv ".deploy/new/$node" .deploy/
fi
export PATH="$PWD/.deploy/$node/bin:$PATH" HOME="${HOME:-$PWD/.deploy}"
export npm_config_cache="$PWD/.deploy/npm" ASTRO_TELEMETRY_DISABLED=1

if ! cmp -s package-lock.json .deploy/package-lock.json; then
  npm ci --no-audit --no-fund
  cp package-lock.json .deploy/
fi
npm run build -- --outDir .deploy/dist
cp -R .deploy/dist/. .
git rev-parse HEAD > .deploy/commit
echo "Deployed."
BASH;

// The lock makes a second deploy wait for the first. tee -p keeps going when the web server closes the connection.
$run = "{ $steps\n} 2>&1 | tee -p .deploy/deploy.log";
passthru('flock .deploy/lock bash -eo pipefail -c '.escapeshellarg($run), $status);
echo $status === 0 ? '' : "\nDeploy failed, and the site is as it was.\n";
