from __future__ import annotations
import json
from datetime import datetime, timedelta
from pathlib import Path
from collections import defaultdict

def generate_analytics_data(geojson_path: Path, output_path: Path):
    with open(geojson_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    features = data.get("features", [])

    focos_por_semana = defaultdict(int)
    focos_por_bioma = defaultdict(int)

    # Para identificar a semana corretamente, usamos a data de início da semana (segunda-feira)
    # O GeoJSON tem "DataHora" no formato "YYYY/MM/DD HH:MM:SS"
    for feature in features:
        props = feature.get("properties", {})
        data_hora_str = props.get("DataHora")
        bioma = props.get("Bioma")

        if data_hora_str and bioma:
            dt_obj = datetime.strptime(data_hora_str, "%Y/%m/%d %H:%M:%S")
            # Encontra a segunda-feira da semana atual
            start_of_week = dt_obj - timedelta(days=dt_obj.weekday())
            week_label = start_of_week.strftime("%Y-%m-%d")

            focos_por_semana[week_label] += 1
            focos_por_bioma[bioma] += 1

    # Ordenar focos por semana
    sorted_semanas = sorted(focos_por_semana.items())
    
    # Preparar dados para JSON
    output_data = {
        "focos_por_semana": [{"week": w, "count": c} for w, c in sorted_semanas],
        "focos_por_bioma": [{"bioma": b, "count": c} for b, c in focos_por_bioma.items()],
        "total_focos": len(features)
    }

    with open(output_path, "w", encoding="utf-8") as f_out:
        json.dump(output_data, f_out, ensure_ascii=False, indent=2)

    print(f"Dados de análises gerados em {output_path}. Total de focos: {len(features)}")

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Generate analytics data from GeoJSON.")
    parser.add_argument("geojson_file", help="Path to the input GeoJSON file.")
    parser.add_argument("output_file", help="Path for the output JSON file.")
    args = parser.parse_args()

    generate_analytics_data(Path(args.geojson_file), Path(args.output_file))
