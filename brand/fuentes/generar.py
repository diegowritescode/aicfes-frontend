#!/usr/bin/env python3
"""
Generate a brand image with Gemini, from a prompt file.

The prompt lives in a file rather than on the command line because
these are long, they get edited a dozen times, and the one that
produced an image you liked is the one worth keeping. Every run
writes the prompt beside the image it made.

Usage:
    python3 generar.py prompts/mascota-01.txt
    python3 generar.py prompts/mascota-01.txt --ref refs/estilo.png
"""

import argparse
import base64
import json
import os
import sys
import urllib.request
from datetime import datetime
from pathlib import Path

RAIZ = Path(__file__).parent
SALIDA = RAIZ / "imagenes"

# Nano Banana 2.1. Images have no free tier, so every call costs:
# about USD 0.034 at 1K. Stated here because a script that spends
# money should say so where it is read.
MODELO = "gemini-2.5-flash-image"
PRECIO_APROX_USD = 0.034


def generar(prompt: str, referencias: list[Path]) -> bytes:
    clave = os.environ.get("GEMINI_API_KEY", "").strip()
    if not clave:
        sys.exit(
            "Falta GEMINI_API_KEY.\n"
            "  echo 'export GEMINI_API_KEY=\"...\"' >> ~/.zshrc && source ~/.zshrc"
        )

    partes: list[dict] = [{"text": prompt}]

    # Reference images go before the prompt's text in the request but
    # after it in the list; the API reads them together.
    for ruta in referencias:
        datos = base64.b64encode(ruta.read_bytes()).decode()
        tipo = "image/png" if ruta.suffix.lower() == ".png" else "image/jpeg"
        partes.insert(0, {"inline_data": {"mime_type": tipo, "data": datos}})

    cuerpo = json.dumps({"contents": [{"parts": partes}]}).encode()

    peticion = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODELO}:generateContent",
        data=cuerpo,
        headers={"Content-Type": "application/json", "x-goog-api-key": clave},
    )

    try:
        with urllib.request.urlopen(peticion, timeout=120) as r:
            respuesta = json.load(r)
    except urllib.error.HTTPError as e:
        detalle = e.read().decode()[:400]
        sys.exit(f"Gemini respondió {e.code}:\n{detalle}")

    # The image comes back inline, base64, among parts that may also
    # include text the model decided to add.
    for candidato in respuesta.get("candidates", []):
        for parte in candidato.get("content", {}).get("parts", []):
            datos = parte.get("inlineData") or parte.get("inline_data")
            if datos and datos.get("data"):
                return base64.b64decode(datos["data"])

    sys.exit(f"No vino ninguna imagen. Respuesta:\n{json.dumps(respuesta)[:600]}")


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("prompt", type=Path, help="archivo con el prompt")
    p.add_argument("--ref", type=Path, action="append", default=[],
                   help="imagen de referencia (se puede repetir)")
    args = p.parse_args()

    if not args.prompt.exists():
        sys.exit(f"No existe {args.prompt}")

    texto = args.prompt.read_text().strip()
    for r in args.ref:
        if not r.exists():
            sys.exit(f"No existe la referencia {r}")

    SALIDA.mkdir(exist_ok=True)
    sello = datetime.now().strftime("%H%M%S")
    nombre = f"{args.prompt.stem}-{sello}"

    print(f"Generando {nombre}… (~USD {PRECIO_APROX_USD:.3f})")
    imagen = generar(texto, args.ref)

    destino = SALIDA / f"{nombre}.png"
    destino.write_bytes(imagen)
    # The prompt is kept beside the image: the one that produced a
    # result you liked is the one worth having.
    (SALIDA / f"{nombre}.txt").write_text(texto + "\n")

    print(f"  {destino}")


if __name__ == "__main__":
    main()
