import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS
import logic
import os
import math

app = Flask(__name__)
CORS(app)

class NaNHandlingJSONEncoder:
    @staticmethod
    def clean_data(obj):
        """Recursively clean NaN values from data structures"""
        if isinstance(obj, dict):
            return {k: NaNHandlingJSONEncoder.clean_data(v) for k, v in obj.items()}
        elif isinstance(obj, list):
            return [NaNHandlingJSONEncoder.clean_data(item) for item in obj]
        elif isinstance(obj, float):
            if math.isnan(obj):
                return None
            return obj
        return obj

MASTER_DB = {}
FOOD_WEB_RULES = {}
BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def load_food_web():
    """Load food web rules from CSV"""
    global FOOD_WEB_RULES
    try:
        food_web_path = os.path.join(BASE_DIR, 'food_web.csv')
        if os.path.exists(food_web_path):
            fw_df = pd.read_csv(food_web_path)
            FOOD_WEB_RULES = fw_df.groupby('predator')['prey'].apply(list).to_dict()
            print(f" -> Loaded Food Web Rules ({len(FOOD_WEB_RULES)} predators)")
        else:
            print(" -> Warning: food_web.csv not found, using empty food web rules")
            FOOD_WEB_RULES = {}
    except Exception as e:
        print(f" !! Failed to load food_web.csv: {e}")
        FOOD_WEB_RULES = {}


def transform_cell_for_frontend(processed_cell):
    """Transform processed cell data to match frontend format"""
    return {
        "id": processed_cell["id"],
        "row": processed_cell["grid_pos"]["r"],
        "col": processed_cell["grid_pos"]["c"],
        "depth": processed_cell["data"]["depth"],
        "biome": processed_cell["data"]["biome"],
        "visuals": {
            "color": processed_cell["visuals"]["color"],
            "poi": processed_cell["data"].get("poi")
        },
        "vector": processed_cell.get("vector"),
        "fish_list": processed_cell["data"]["fish"],
        "simulation": {
            "score": processed_cell["simulation"]["biodiversity_score"],
            "status": processed_cell["simulation"]["trophic_status"],
            "warnings": processed_cell["simulation"]["warnings"]
        },
        "data": processed_cell["data"]
    }


def load_world_data():
    global MASTER_DB
    print("Loading world_data.csv...")
    try:
        csv_path = os.path.join(BASE_DIR, 'world_data.csv')
        df = pd.read_csv(csv_path)
        df.columns = df.columns.str.strip()

        depth_col = df.get('depth_m')
        if depth_col is not None and len(depth_col) > 0:
            logic.MIN_DEPTH = float(depth_col.min())
            logic.MAX_DEPTH = float(depth_col.max())
            print(f" -> Updated Logic Depth Range: {logic.MIN_DEPTH}m to {logic.MAX_DEPTH}m")

        grouped = df.groupby(['row', 'col'])
        temp_db = {}

        for (r, c), group in grouped:
            id_str = f"{r},{c}"
            first = group.iloc[0]
            cell_data = {}
            
            cell_data['biome'] = str(first.get('biome', 'ocean'))
            depth_val = first.get('depth_m', 1000)
            cell_data['depth_m'] = float(depth_val) if pd.notna(depth_val) else 1000.0
            
            cell_data['u_mps'] = float(first.get('u_mps', 0)) if pd.notna(first.get('u_mps')) else 0
            cell_data['v_mps'] = float(first.get('v_mps', 0)) if pd.notna(first.get('v_mps')) else 0
            cell_data['speed_mps'] = float(first.get('speed_mps', 0)) if pd.notna(first.get('speed_mps')) else 0
            cell_data['stability'] = str(first.get('stability', 'medium'))
            
            temp_val = first.get('temperature_c')
            cell_data['temperature_c'] = float(temp_val) if pd.notna(temp_val) else None
            pressure_val = first.get('pressure_atm')
            cell_data['pressure_atm'] = float(pressure_val) if pd.notna(pressure_val) else None
            
            hazards = []
            if pd.notna(first.get('type_x')):
                hazards.append(str(first.get('type_x')))
            cell_data['hazard_list'] = hazards
            
            fish_list = []
            for _, row in group.iterrows():
                if pd.notna(row.get('species')):
                    econ_val = row.get('economic_value', 10)
                    trop_val = row.get('trophic_level', 1)
                    econ_float = float(econ_val) if pd.notna(econ_val) else 10.0
                    if econ_float >= 50:
                        value_category = "high"
                    elif econ_float >= 20:
                        value_category = "medium"
                    else:
                        value_category = "low"
                    fish_list.append({
                        "species": str(row['species']),
                        "value_category": value_category,
                        "trophic_level": float(trop_val) if pd.notna(trop_val) else 1.0
                    })
            cell_data['fish_list'] = fish_list
            
            health_val = first.get('health_index')
            if pd.notna(health_val) and float(health_val) > 0:
                cell_data['health_index'] = float(health_val)
            else:
                cell_data['health_index'] = None
            
            bio_index_val = first.get('biodiversity_index')
            cell_data['biodiversity_index'] = float(bio_index_val) if pd.notna(bio_index_val) else None
            
            if pd.notna(first.get('label')):
                cell_data['poi_label'] = str(first.get('label'))
                cell_data['poi_cat'] = str(first.get('category', ''))
                cell_data['poi_desc'] = str(first.get('description_x', ''))
            else:
                cell_data['poi_label'] = None
                cell_data['poi_cat'] = None
                cell_data['poi_desc'] = None
            
            if pd.notna(first.get('type_y')):
                cell_data['res_type'] = str(first.get('type_y'))
                cell_data['res_desc'] = str(first.get('description_y', ''))
                res_val = first.get('economic_value')
                if pd.notna(res_val):
                    res_float = float(res_val)
                    if res_float >= 50000:
                        cell_data['res_value_category'] = "high"
                    elif res_float >= 10000:
                        cell_data['res_value_category'] = "medium"
                    else:
                        cell_data['res_value_category'] = "low"
                else:
                    cell_data['res_value_category'] = "medium"
            else:
                cell_data['res_type'] = None
                cell_data['res_desc'] = None
                cell_data['res_value_category'] = None

            processed = logic.process_cell_data(int(r), int(c), cell_data, FOOD_WEB_RULES)
            temp_db[id_str] = transform_cell_for_frontend(processed)

        MASTER_DB = temp_db
        print(f" -> Success! Loaded {len(MASTER_DB)} sectors.")

    except Exception as e:
        print(f"CRITICAL ERROR LOADING CSV: {e}")
        import traceback
        traceback.print_exc()
        MASTER_DB = {}


@app.route('/api/test', methods=['GET'])
def test_endpoint():
    return jsonify({"status": "ok", "message": "Backend is running"})

@app.route('/api/init', methods=['GET'])
def init_game():
    if not MASTER_DB: load_world_data()
    cleaned_db = NaNHandlingJSONEncoder.clean_data(MASTER_DB)
    return jsonify(cleaned_db)


@app.route('/api/fish', methods=['POST'])
def fish_action():
    data = request.json
    id_str = f"{data.get('row')},{data.get('col')}"

    if id_str not in MASTER_DB:
        return jsonify({"status": "error", "message": "Invalid Sector"}), 404

    cell = MASTER_DB[id_str]
    if not cell['fish_list']:
        return jsonify({"status": "fail", "message": "Empty Sector"})

    import random
    caught = random.choice(cell['fish_list'])
    cell['fish_list'].remove(caught)

    trophic_status, eco_warnings, bio_score = logic.analyze_food_web(cell['fish_list'], FOOD_WEB_RULES)
    new_sim = {
        "score": round(bio_score, 2),
        "status": trophic_status,
        "warnings": eco_warnings
    }
    cell['simulation'] = new_sim

    loot_info = {
        "species": caught['species'],
        "value_category": caught.get('value_category', 'medium'),
        "trophic_level": caught.get('trophic_level', 1)
    }
    
    response_data = {
        "status": "success",
        "message": f"Caught {caught['species']}! ({loot_info['value_category']} value)",
        "loot": loot_info,
        "new_sim": new_sim,
        "updated_fish_list": cell['fish_list']
    }
    cleaned_response = NaNHandlingJSONEncoder.clean_data(response_data)
    return jsonify(cleaned_response)


if __name__ == '__main__':
    load_food_web()
    load_world_data()
    print("SERVER RUNNING ON PORT 5001")
    app.run(debug=True, port=5001)