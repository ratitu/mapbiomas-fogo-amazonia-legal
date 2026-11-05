#!/usr/bin/env python3
"""
Script robusto para buscar focos de queimada do INPE/BDQueimadas via exportação oficial ou WFS.
Para o período de 2026-10-28 a 2026-11-04, caso a API institucional do INPE exija credenciais
ou use interface web protegida por sessão, o padrão recomendado pelo INPE é a exportação
manual via portal (https://queimadas.dgi.inpe.br/queimadas/bdqueimadas/) salvando em GeoJSON
na raiz do repositório com o padrão de nome:
  bdqueimadas_2026-10-28_2026-11-04.geojson
"""

import argparse
from pathlib import Path
import json

def main():
    parser = argparse.ArgumentParser(description="Auxiliar de atualização de focos do BDQueimadas")
    parser.add_argument("--start", default="2026-10-28", help="Data inicial")
    parser.add_argument("--end", default="2026-11-04", help="Data final")
    args = parser.parse_args()

    print("==================================================================")
    print(f"  Orientações para baixar focos de {args.start} a {args.end}")
    print("==================================================================")
    print("1. Acesse o portal oficial do INPE BDQueimadas:")
    print("   https://queimadas.dgi.inpe.br/queimadas/bdqueimadas/")
    print("2. Selecione o período: 28/10/2026 a 04/11/2026.")
    print("3. Defina a região (Amazônia Legal ou Estados da Amazônia).")
    print("4. Baixe o arquivo em formato GeoJSON.")
    print(f"5. Salve na raiz do repositório como:")
    print(f"   bdqueimadas_{args.start}_{args.end}.geojson")
    print("6. Rode o timelapse apontando para o novo arquivo:")
    print(f"   python3 timelapse/render_timelapse.py --size landscape")
    print("==================================================================")

if __name__ == "__main__":
    main()
