import os

file_path = 'c:/rehana/main demo/index.html'
new_content_path = 'c:/rehana/main demo/new_section.html'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

with open(new_content_path, 'r', encoding='utf-8') as f:
    new_lines = f.readlines()

# Replace lines 817 to 1024 (1-based), so indices 816 to 1024 (exclusive) in slice?
# Indices to remove: 816, 817, ..., 1023.
# lines[816] is line 817.
# lines[1023] is line 1024.
# So we keep lines[:816] and lines[1024:]

final_lines = lines[:816] + new_lines + lines[1024:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(final_lines)

print("Successfully replaced section.")
