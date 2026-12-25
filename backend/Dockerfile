FROM python:3.14-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 DATABASE_PATH=/data/careerpilot.db OFFLINE_MODE=true DISABLE_LEGACY_API=1
WORKDIR /app
COPY requirements.txt requirements-lock.txt ./
RUN pip install --disable-pip-version-check --no-cache-dir -c requirements-lock.txt -r requirements.txt && pip check
RUN useradd --uid 10001 --create-home careerpilot && mkdir /data && chown careerpilot:careerpilot /data
COPY *.py references.json ./
USER careerpilot
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s CMD python -c "import os,urllib.request; urllib.request.urlopen('http://127.0.0.1:'+os.getenv('PORT','8000')+'/health',timeout=3)"
CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port \"${PORT:-8000}\" --no-access-log --workers 1"]
