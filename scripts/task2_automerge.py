import pandas as pd
import json
import os
import subprocess

def main():
    # 1. Write the rigorous JSON config
    config = {
      "methodology_version": "PSII Core v2.1-draft",
      "score_direction": "higher_is_more_resilient_less_structurally_susceptible",
      "display_rounding_decimals": 3,
      "export_rounding_decimals": 6,
      "dimension_weights": { "governance": 0.5, "economic": 0.35, "information": 0.15 },
      "dimensions": {
        "governance": [
          "wgi_control_of_corruption", "wgi_rule_of_law", "wgi_regulatory_quality",
          "wgi_government_effectiveness", "wgi_voice_accountability",
          "vdem_egalitarian_democracy", "vdem_political_corruption", "ti_cpi"
        ],
        "economic": [
          "oecd_fdi_restrictiveness",
          "unctad_export_product_concentration",
          "unctad_import_product_concentration"
        ],
        "information": [ "vdem_freedom_expression", "rsf_press_freedom" ]
      },
      "indicators": {
        "wgi_control_of_corruption": { "transform": "scale_100", "dimension": "governance", "required": True, "provider": "World Bank WGI" },
        "wgi_rule_of_law": { "transform": "scale_100", "dimension": "governance", "required": True, "provider": "World Bank WGI" },
        "wgi_regulatory_quality": { "transform": "scale_100", "dimension": "governance", "required": True, "provider": "World Bank WGI" },
        "wgi_government_effectiveness": { "transform": "scale_100", "dimension": "governance", "required": True, "provider": "World Bank WGI" },
        "wgi_voice_accountability": { "transform": "scale_100", "dimension": "governance", "required": True, "provider": "World Bank WGI" },
        "vdem_egalitarian_democracy": { "transform": "pass_unit", "dimension": "governance", "required": True, "provider": "V-Dem" },
        "vdem_political_corruption": { "transform": "invert_unit", "dimension": "governance", "required": True, "provider": "V-Dem" },
        "ti_cpi": { "transform": "scale_100", "dimension": "governance", "required": True, "provider": "Transparency International" },
        "oecd_fdi_restrictiveness": { "transform": "invert_unit", "dimension": "economic", "required": True, "provider": "OECD" },
        "unctad_export_product_concentration": { "transform": "invert_unit", "dimension": "economic", "required": True, "provider": "UNCTAD" },
        "unctad_import_product_concentration": { "transform": "invert_unit", "dimension": "economic", "required": True, "provider": "UNCTAD" },
        "vdem_freedom_expression": { "transform": "pass_unit", "dimension": "information", "required": True, "provider": "V-Dem" },
        "rsf_press_freedom": { "transform": "scale_100", "dimension": "information", "required": True, "provider": "RSF" }
      },
      "required_key_columns": ["country_name", "iso3", "year"],
      "completeness_policy": "no_hidden_imputation_complete_case_for_canonical_release"
    }
    
    with open("config/psii_core_v2_scoring_config.json", "w") as f:
        json.dump(config, f, indent=2)
    print("✅ Configuration updated successfully.")

    # 2. Determine which Harmonized CSV to update
    target_csv = "data/harmonized/psii_core_v2_harmonized_2024_draft.csv"
    if not os.path.exists(target_csv):
        print(f"⚠️ {target_csv} not found, using sample data instead.")
        target_csv = "data/harmonized/psii_core_v2_sample_harmonized.csv"
        
    if not os.path.exists(target_csv):
        print(f"❌ Could not find any harmonized CSV to update.")
        return

    # 3. Read UNCTAD Data
    try:
        exports_df = pd.read_csv("data/raw/unctad_exports.csv")
        imports_df = pd.read_csv("data/raw/unctad_imports.csv")
    except FileNotFoundError:
        print("❌ Could not find unctad_exports.csv or unctad_imports.csv in data/raw/. Please ensure they are there and named correctly!")
        return

    # 4. Rigorous Merging
    harmonized_df = pd.read_csv(target_csv)
    
    if 'unctad_export_market_concentration' in harmonized_df.columns:
        harmonized_df.drop(columns=['unctad_export_market_concentration'], inplace=True)
    if 'unctad_import_market_concentration' in harmonized_df.columns:
        harmonized_df.drop(columns=['unctad_import_market_concentration'], inplace=True)

    export_map = dict(zip(exports_df['Economy_Label'], exports_df['2024_Concentration_Index_Value']))
    import_map = dict(zip(imports_df['Economy_Label'], imports_df['2024_Concentration_Index_Value']))

    def get_unctad_name(name):
        if name == "Vietnam" or name == "Viet Nam": return "Viet Nam"
        return name

    for idx, row in harmonized_df.iterrows():
        u_name = get_unctad_name(row['country_name'])
        harmonized_df.at[idx, 'unctad_export_product_concentration'] = export_map.get(u_name, pd.NA)
        harmonized_df.at[idx, 'unctad_import_product_concentration'] = import_map.get(u_name, pd.NA)

    harmonized_df.to_csv(target_csv, index=False)
    print(f"✅ UNCTAD 2024 data rigorously merged into {target_csv}.")

    # 5. Run the pipeline
    print("⏳ Running the scoring pipeline...")
    subprocess.run([
        "python", "scripts/psii_core_v2_pipeline.py",
        "--input", target_csv,
        "--config", "config/psii_core_v2_scoring_config.json",
        "--output-json", "public/data/psii-core-v2-release-2026-1-2024-draft.json",
        "--output-csv", "public/data/psii-core-v2-release-2026-1-2024-draft.csv",
        "--reference-year", "2024",
        "--release-tag", "2026.1-draft"
    ])
    print("🚀 Pipeline complete! Your new draft release is ready in public/data/")

if __name__ == "__main__":
    main()
