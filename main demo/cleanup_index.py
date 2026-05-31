import os

with open('c:/rehana/main demo/index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
skip_mode = False

for i, line in enumerate(lines):
    # Remove duplicate comments
    if line.strip() == '<!-- Role Selection Section -->' and i > 0 and lines[i-1].strip() == '<!-- Role Selection Section -->':
        continue
    
    # Remove old script logic (heuristic: lines 1105 to 1151 in original, but let's match content)
    # Start of old script
    if 'function showRegistrationForm(role) {' in line:
        skip_mode = True
    
    # End of old script (start of smooth scrolling)
    if '// Smooth scrolling for anchor links' in line:
        skip_mode = False
    
    if not skip_mode:
        new_lines.append(line)

with open('c:/rehana/main demo/index_new.html', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
