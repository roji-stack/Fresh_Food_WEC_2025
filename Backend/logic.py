import math

SHALLOW_COLOR = (135, 206, 255)
DEEP_COLOR = (25, 25, 112)

MIN_DEPTH = 200.0
MAX_DEPTH = 7000.0

def lerp(start, end, t):
    """Linear interpolation between start and end based on t (0.0 to 1.0)"""
    return start + (end - start) * t

def hex_from_rgb(rgb):
    return "#{:02x}{:02x}{:02x}".format(int(rgb[0]), int(rgb[1]), int(rgb[2]))

def get_dynamic_color(depth, biome, health_index):
    """Generate color based on depth, biome, and reef health"""
    if health_index is None or health_index <= 0:
        health_index = 1.0
    
    safe_depth = max(MIN_DEPTH, min(depth, MAX_DEPTH))
    t = (safe_depth - MIN_DEPTH) / (MAX_DEPTH - MIN_DEPTH)
    
    r = lerp(SHALLOW_COLOR[0], DEEP_COLOR[0], t)
    g = lerp(SHALLOW_COLOR[1], DEEP_COLOR[1], t)
    b = lerp(SHALLOW_COLOR[2], DEEP_COLOR[2], t)
    
    if biome == 'hydrothermal':
        r = min(255, r + 40)
        g = max(0, g - 10)
        b = max(0, b - 10)
    elif biome == 'trench_wall':
        r, g, b = r*0.75, g*0.75, b*0.85

    if health_index < 1.0 and health_index <= 0.5:
        avg = (r + g + b) / 3
        r = lerp(r, avg, 0.4)
        g = lerp(g, avg, 0.4)
        b = lerp(b, avg, 0.3)
    elif health_index <= 0.75:
        avg = (r + g + b) / 3
        r = lerp(r, avg, 0.15)
        g = lerp(g, avg, 0.15)
        b = lerp(b, avg, 0.1)
    elif health_index > 0.75:
        avg = (r + g + b) / 3
        r = lerp(avg, r, 0.4)
        g = lerp(avg, g, 0.4)
        b = lerp(avg, b, 0.5)
    return hex_from_rgb((r, g, b))

def analyze_food_web(fish_list, food_web_rules, biodiversity_index=None):
    """Check ecosystem balance and calculate biodiversity score"""
    warnings = []
    species_present = set(f['species'] for f in fish_list)
    
    if biodiversity_index is not None:
        biodiversity_score = float(biodiversity_index)
    else:
        species_count = len(species_present)
        total_fish = len(fish_list)
        species_score = min(1.0, species_count / 8.0)
        abundance_factor = min(1.0, total_fish / 20.0)
        biodiversity_score = (species_score * 0.7) + (abundance_factor * 0.3)
    
    for fish in fish_list:
        predator = fish['species']
        if predator in food_web_rules:
            prey_options = food_web_rules[predator]
            has_food = any(prey in species_present for prey in prey_options)
            if not has_food:
                warnings.append(f"{predator} is starving")

    status = "Stable"
    if len(warnings) > 0: status = "Unbalanced"
    if not fish_list: status = "Empty"

    return status, warnings, biodiversity_score

# def calculate_reef_health(coral_data, hazard_list, biodiversity_score):
#     """
#     Determines if the coral is healthy based on hazards and fish life.
#     """
#     if not coral_data:
#         return None, "No Reef"

#     base_health = coral_data.get('health_index', 1.0)
    
#     # Hazard Impact
#     is_acidic = any('acidic_zone' in h for h in hazard_list)
#     if is_acidic:
#         base_health -= 0.4 
        
#     # Biodiversity Impact (Fish protect reefs from algae)
#     if biodiversity_score < 0.25:
#         base_health -= 0.25

#     # Return Status Label
#     if base_health > 0.8: return base_health, "Thriving"
#     elif base_health > 0.4: return base_health, "Stressed"
#     else: return base_health, "Bleached"

# In logic.py

def process_cell_data(row, col, cell_data, food_web_rules):
    """
    The Main Function: Packages everything for React.
    Now accepts the raw cell_data (row from MASTER_DB) and parses objects internally.
    """
    # --- DATA EXTRACTION ---
    # Parse basic fields directly from the master dictionary
    biome = cell_data.get('biome', 'unknown')
    depth = cell_data.get('depth_m', 0)
    hazards = cell_data.get('hazard_list', [])
    fish = cell_data.get('fish_list', [])

    coral = None
    if cell_data.get('health_index') is not None and cell_data.get('health_index') != 0:
        coral = {'health_index': cell_data['health_index']}

    poi = None
    if cell_data.get('poi_cat') is not None and cell_data.get('poi_cat') != 0:
        poi = {
            'category': cell_data.get('poi_cat'),
            'description': cell_data.get('poi_desc'),
            'label': cell_data.get('poi_label')
        }

    resource = None
    if cell_data.get('res_type') is not None and cell_data.get('res_type') != 0:
        resource = {
            'type': cell_data.get('res_type'),
            'description': cell_data.get('res_desc'),
            'value_category': cell_data.get('res_value_category')
        }

    bio_index = cell_data.get('biodiversity_index')
    trophic_status, eco_warnings, bio_score = analyze_food_web(fish, food_web_rules, biodiversity_index=bio_index)
    
    if coral and coral.get('health_index') is not None:
        current_health = float(coral.get('health_index', 1.0))
    else:
        current_health = 1.0
    color = get_dynamic_color(depth, biome, current_health)
    
    u, v = cell_data.get('u_mps', 0), cell_data.get('v_mps', 0)
    speed, stab = cell_data.get('speed_mps', 0), cell_data.get('stability', 'medium')
    
    vector_data = None
    if speed > 0.1:
        angle = math.degrees(math.atan2(v, u))
        vector_data = {
            "rotation": angle, 
            "magnitude": speed, 
            "color": "#ffae00" if stab == 'low' else "#00d2ff"
        }

    return {
        "id": f"{row},{col}",
        "grid_pos": {"r": row, "c": col},
        "visuals": {
            "color": color,
            "opacity": 1.0,
            "poi_icon": poi.get('category') if poi else None,
            "resource_icon": resource.get('type') if resource else None,
        },
        "vector": vector_data,
        "simulation": {
            "biodiversity_score": round(bio_score, 2),
            "trophic_status": trophic_status,
            "warnings": eco_warnings,
        },
        "logic": {
            "has_fish": len(fish) > 0,
            "has_poi": poi is not None
        },
        "data": {
            "biome": biome.replace("_", " ").title(),
            "depth": int(depth),
            "hazards": hazards,
            "fish": fish,
            "poi": poi,
            "resource": resource
        }
    }