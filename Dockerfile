# Agent for an always-on Linux server. Standard library only, so pip is removed:
# it is not needed at runtime and it carries its own vulnerable dependencies.
FROM python:3.14.11-alpine3.25@sha256:f7fe79c2ed17558835aaeeaa1a5236a14834ce5341bd1ef89d93646b9feaa7b3
RUN apk upgrade --no-cache \
 && pip uninstall -y --root-user-action=ignore pip \
 && rm -rf /usr/local/lib/python3.14/ensurepip /usr/local/lib/python3.14/idlelib /usr/local/lib/python3.14/test /root/.cache
COPY agent /app/agent
COPY config /app/config
COPY web /app/web
ENV HOME=/config PYTHONDONTWRITEBYTECODE=1
USER 1000:1000
HEALTHCHECK --interval=30s --timeout=8s --start-period=15s CMD ["python", "/app/agent/deck.py", "--health"]
CMD ["python", "-u", "/app/agent/deck.py"]
