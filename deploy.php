<?php

$commands = [

];

$current_directory = dirname(__FILE__);


$commands[] = "git config pull.rebase true";
$commands[] = "git status";
$commands[] = "(git pull|| echo 'Nothing to pull')";
$commands[] = "ls -la";


$command = implode(" && ", $commands);

echo "<pre>$command</pre>";

$output = shell_exec($command);

echo "<pre>$output</pre>";
