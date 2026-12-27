<?php

// Deploy webhook for DreamHost. It pulls main and copies the built site from dist/ to the web root.
//
// The site is built before a commit, with `npm run build`. Node crashes when a web request starts it on DreamHost,
// because processes of the web server can't make memory executable.
//
//   curl https://tikakhanna.com/deploy.php

chdir(__DIR__);
header('Content-Type: text/plain; charset=utf-8');

$steps = [
    'git fetch origin main',
    'git reset --hard FETCH_HEAD',
    '[ ! -e robots.txt ] || [ -e robots.txt.old ] || cp robots.txt robots.txt.old',
    'rm -rf .deploy _astro courses projects',   // .deploy held Node in an earlier version
    'cp -R dist/. .',
];

foreach ($steps as $cmd) {
    echo "$ {$cmd}\n";
    passthru("{$cmd} 2>&1", $status);
    if ($status !== 0) {
        http_response_code(500);
        exit("Deploy failed.\n");
    }
}

echo "Deployed.\n";
