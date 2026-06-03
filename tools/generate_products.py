import json
import random
import re
from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parents[1]
img_dir = base / 'images'
output = base / 'data' / 'products.json'
output.parent.mkdir(parents=True, exist_ok=True)

files = sorted([p.name for p in img_dir.iterdir() if p.is_file()])

ignore_prefixes = ['logo']
ignore_extensions = ['.mp4', '.mov', '.avi', '.gif']


def base_key(filename):
    name = re.sub(r"\.[a-zA-Z0-9]+$", '', filename)
    name = re.sub(r"\s*\(\d+\)$", '', name)
    return name.strip()

groups = {}
for f in files:
    low = f.lower()
    if any(low.startswith(prefix) for prefix in ignore_prefixes):
        continue
    if any(low.endswith(ext) for ext in ignore_extensions):
        continue
    groups.setdefault(base_key(f), []).append(f)

palette = [
    ('Soft Pink', (235, 192, 203)),
    ('Mint Green', (161, 221, 181)),
    ('Ivory', (241, 235, 224)),
    ('Champagne Gold', (217, 179, 98)),
    ('Burnt Sienna', (195, 103, 98)),
    ('Regal Blue', (70, 97, 135)),
    ('Lavender', (187, 152, 212)),
    ('Mustard', (207, 160, 31)),
    ('Coral', (232, 129, 118)),
    ('Emerald', (46, 125, 50)),
    ('Maroon', (120, 40, 45)),
    ('Cream', (238, 224, 200)),
    ('White', (245, 245, 245)),
    ('Peach', (247, 190, 170)),
    ('Champagne', (222, 184, 135)),
]

fabric_options = [
    '100% Cotton',
    'Cotton Blend',
    'Silk Blend',
    'Rayon',
    'Linen',
    'Chiffon',
    'Viscose',
    'Cotton Silk',
    'Modal Blend'
]

secondary_colors = {
    'Soft Pink': ['Blush', 'Cream', 'Peach'],
    'Mint Green': ['Sage', 'Ivory', 'Gold'],
    'Ivory': ['Gold', 'Blush', 'Champagne'],
    'Champagne Gold': ['Rose Gold', 'Ivory', 'Beige'],
    'Burnt Sienna': ['Rust', 'Maroon', 'Mustard'],
    'Regal Blue': ['Navy', 'Silver', 'White'],
    'Lavender': ['Lilac', 'Cream', 'Dusty Pink'],
    'Mustard': ['Brown', 'Olive', 'Rust'],
    'Coral': ['Peach', 'Champagne', 'White'],
    'Emerald': ['Forest Green', 'Gold', 'Beige'],
    'Maroon': ['Gold', 'Cream', 'Navy'],
    'Cream': ['Beige', 'Champagne', 'White'],
    'White': ['Ivory', 'Gold', 'Silver'],
    'Peach': ['Coral', 'Cream', 'Rose'],
    'Champagne': ['Gold', 'Ivory', 'Blush'],
}

adjectives = [
    'Jaipuri', 'Ethereal', 'Moonlit', 'Regal', 'Blushing', 'Graceful', 'Midnight',
    'Radiant', 'Velvet', 'Saffron', 'Bloom', 'Dreamy', 'Heritage', 'Royal',
    'Luxe', 'Ivory', 'Silken', 'Aurora'
]

category_choices = [
    'Cotton Kurtis',
    'A-Line Kurtis',
    'Printed Kurtis',
    'Floral Kurtis',
    'Partywear Kurtis',
    'Embroidered Kurtis',
    'Office Wear',
    'Premium Collection',
    'Festive Collection',
    'Jaipur Special Collection'
]

category_map = {
    'Soft Pink': ['A-Line Kurtis', 'Floral Kurtis', 'Premium Collection'],
    'Mint Green': ['Cotton Kurtis', 'Floral Kurtis', 'Premium Collection'],
    'Ivory': ['Office Wear', 'Premium Collection', 'Jaipur Special Collection'],
    'Champagne Gold': ['Festive Collection', 'Partywear Kurtis', 'Embroidered Kurtis'],
    'Burnt Sienna': ['Partywear Kurtis', 'Embroidered Kurtis', 'Jaipur Special Collection'],
    'Regal Blue': ['Festive Collection', 'Embroidered Kurtis', 'Premium Collection'],
    'Lavender': ['Floral Kurtis', 'A-Line Kurtis', 'Premium Collection'],
    'Mustard': ['Floral Kurtis', 'Cotton Kurtis', 'Jaipur Special Collection'],
    'Coral': ['Printed Kurtis', 'Premium Collection', 'Partywear Kurtis'],
    'Emerald': ['Printed Kurtis', 'Partywear Kurtis', 'Premium Collection'],
    'Maroon': ['Festive Collection', 'Embroidered Kurtis', 'Partywear Kurtis'],
    'Cream': ['Office Wear', 'Jaipur Special Collection', 'Cotton Kurtis'],
    'White': ['Office Wear', 'Premium Collection', 'Cotton Kurtis'],
    'Peach': ['Floral Kurtis', 'A-Line Kurtis', 'Premium Collection'],
    'Champagne': ['Office Wear', 'Festive Collection', 'Premium Collection'],
}


def nearest_color(rgb):
    best = None
    best_dist = float('inf')
    for name, c in palette:
        dist = sum((rgb[i] - c[i]) ** 2 for i in range(3))
        if dist < best_dist:
            best, best_dist = name, dist
    return best


def assign_category(color_name, group_name):
    if color_name in category_map:
        return random.choice(category_map[color_name])

    lower = group_name.lower()
    if 'festive' in lower or 'party' in lower or 'jaipur' in lower:
        return random.choice(['Festive Collection', 'Partywear Kurtis', 'Jaipur Special Collection'])
    if 'office' in lower or 'work' in lower:
        return 'Office Wear'
    if 'print' in lower:
        return 'Printed Kurtis'
    if 'floral' in lower:
        return 'Floral Kurtis'
    if 'line' in lower:
        return 'A-Line Kurtis'
    return random.choice(category_choices)


def build_title(color_name, category):
    suffix = category.replace(' Collection', '').strip()
    if 'Office' in category:
        suffix = 'Office Kurti'
    elif 'A-Line' in category:
        suffix = 'A-Line Kurti'
    elif 'Floral' in category:
        suffix = 'Floral Kurti'
    elif 'Printed' in category:
        suffix = 'Printed Kurti'
    elif 'Partywear' in category or 'Embroidered' in category:
        suffix = 'Party Kurti'
    elif 'Premium' in category:
        suffix = 'Signature Kurti'
    elif 'Festive' in category:
        suffix = 'Festive Kurti'
    elif 'Jaipur Special' in category:
        suffix = 'Jaipur Special Kurti'
    else:
        suffix = suffix + ' Kurti'
    return f"{random.choice(adjectives)} {color_name} {suffix}"


def care_instruction(fabric):
    if 'Silk' in fabric or 'Chiffon' in fabric or 'Viscose' in fabric:
        return 'Dry clean recommended. Iron on low heat inside out.'
    if 'Linen' in fabric:
        return 'Gentle machine wash cold. Dry in shade.'
    return 'Machine wash cold with similar colors. Do not bleach.'


def build_description(title, fabric, category, color_name):
    if 'Office' in category or 'Premium' in category:
        return (
            f"{title} blends Jaipur-inspired elegance with modern tailoring. Crafted in {fabric.lower()}, "
            f"it offers effortless luxury for every day while keeping a refined silhouette and comfort at the heart of the design."
        )
    if 'Festive' in category or 'Partywear' in category or 'Embroidered' in category:
        return (
            f"{title} captures handcrafted ethnic elegance with rich texture and subtle shine. "
            f"Designed for celebrations, it pairs a graceful {color_name.lower()} palette with premium craftsmanship to elevate your festive wardrobe."
        )
    if 'Floral' in category or 'Printed' in category:
        return (
            f"{title} brings romantic floral charm to modern ethnic wear. Made in {fabric.lower()}, "
            f"it feels breathable and polished for day-to-night styling, inspired by Jaipur's timeless heritage."
        )
    return (
        f"{title} is a modern classic from The Ethnic Jaipur, perfect for women who love affordable luxury. "
        f"Its {fabric.lower()} texture and elegant finish bring a sophisticated statement to everyday dressing."
    )

products = []
id_counter = 1000
for group_name, images in sorted(groups.items()):
    id_counter += 1
    image_paths = [f"images/{name}" for name in sorted(images)]
    color_name = 'Ivory'
    try:
        with Image.open(img_dir / images[0]) as img:
            img = img.convert('RGB').resize((100, 100))
            pixels = list(img.getdata())
            avg = tuple(sum(c[i] for c in pixels) // len(pixels) for i in range(3))
            color_name = nearest_color(avg)
    except Exception:
        pass

    category = assign_category(color_name, group_name)
    fabric = random.choice(fabric_options)
    secondary = secondary_colors.get(color_name, ['Gold', 'Cream'])
    colors = [color_name] + random.sample(secondary, min(2, len(secondary)))
    random.shuffle(colors)
    sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    sizes = sizes[:random.randint(4, 6)]

    if 'Festive' in category or 'Partywear' in category or 'Embroidered' in category:
        price = random.choice([1199, 1299, 1399, 1499, 1599, 1699, 1799])
    elif 'Premium' in category or 'Jaipur Special' in category:
        price = random.choice([999, 1099, 1199, 1299, 1399, 1499])
    elif 'Office' in category:
        price = random.choice([699, 799, 899, 999, 1099])
    else:
        price = random.choice([549, 649, 749, 849, 949, 1049])

    original = price + random.choice([150, 200, 250, 300, 350])
    stock = random.choice(['In Stock', 'Limited Stock', 'Only a few left', 'New Arrival'])
    title = build_title(color_name, category)
    discount = int((original - price) / original * 100)
    if discount < 10:
        discount = 10

    products.append({
        'id': id_counter,
        'title': title,
        'name': title,
        'category': category,
        'type': category,
        'color': color_name,
        'colors': colors,
        'fabric': fabric,
        'price': price,
        'originalPrice': original,
        'sizes': sizes,
        'images': image_paths,
        'image': image_paths[0],
        'careInstructions': care_instruction(fabric),
        'stockStatus': stock,
        'discount': discount,
        'description': build_description(title, fabric, category, color_name),
        'rating': round(random.uniform(4.4, 5.0), 1),
        'reviews': random.randint(35, 220)
    })

with open(output, 'w', encoding='utf-8') as f:
    json.dump(products, f, indent=2, ensure_ascii=False)

print(f'Wrote {len(products)} products to {output}')
