#!/bin/bash

docker run --rm \
  --network uniondegamers_default \
  -v "$PWD:/usr/src" \
  -w /usr/src \
  -e SONAR_TOKEN \
  -e SONAR_HOST_URL="http://sonarqube:9000" \
  sonarsource/sonar-scanner-cli
