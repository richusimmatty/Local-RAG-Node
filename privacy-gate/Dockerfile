FROM python:3.9

WORKDIR /app

COPY requirements.txt .

# Upgrade pip and build tools
RUN pip install --upgrade pip setuptools wheel

# Install dependencies including the Spacy model directly from the wheel url in requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Download Spacy model (alternative method if not in requirements.txt, but here we used direct URL)
# RUN python -m spacy download en_core_web_lg

COPY main.py .

EXPOSE 8080

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
