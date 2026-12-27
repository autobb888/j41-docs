# The computer on which the walk types: an empty Ubuntu 24.04 with one normal user. Python comes with an Ubuntu that somebody installs, and not with
# this small one, so it is added. The dispatcher and Node.js come from this computer, read only, and it has no network at all.
FROM ubuntu:24.04@sha256:168a88cc61bdd95c8f871e3903d4e0a525e340c2b28a70dadd6d1503ecc7c391
RUN apt-get update && apt-get install -y --no-install-recommends python3 openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN printf '#!/bin/sh\nexec node /opt/dispatcher/src/cli.js "$@"\n' > /usr/local/bin/j41-dispatcher && chmod 755 /usr/local/bin/j41-dispatcher
RUN useradd --create-home --shell /bin/bash you
USER you
WORKDIR /home/you
