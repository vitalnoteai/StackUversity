FROM python:3.13-slim
WORKDIR /app
RUN pip install --no-cache-dir 'redis>=5,<8'
COPY api.py .
USER 65534
CMD ["python", "api.py"]
