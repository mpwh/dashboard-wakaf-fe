import os

BASE_DIR = '/Users/yusufadhikaa/Documents/antigravity_project/Wakaf-Kareem/dashboard-wakaf-fe/app/pages'
MODULES = [
    ('nazhir', 'Nadzir'),
    ('wakif', 'Wakif'),
    ('mauquf', 'Mauquf'),
    ('mauquf-alaih', 'Mauquf Alaih'),
    ('transactions', 'Transactions'),
    ('distribution', 'Distribution'),
    ('documents', 'Documents')
]

PAGES = ['list', 'detail', 'create']

def get_template(module_name, page_type):
    return f"""<script setup lang="ts">
// {module_name} - {page_type}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold">{module_name} - {page_type.capitalize()}</h1>
    <p>This is the {page_type} page for the {module_name} module.</p>
  </div>
</template>
"""

def generate_pages():
    for mod_slug, mod_name in MODULES:
        mod_path = os.path.join(BASE_DIR, mod_slug)
        os.makedirs(mod_path, exist_ok=True)
        for page in PAGES:
            file_path = os.path.join(mod_path, f"{page}.vue")
            if not os.path.exists(file_path):
                with open(file_path, 'w') as f:
                    f.write(get_template(mod_name, page))
                print(f"Created {file_path}")
            else:
                print(f"Skipped {file_path} (already exists)")

if __name__ == '__main__':
    generate_pages()
