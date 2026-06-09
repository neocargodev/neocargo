import os
import re

# Mapping of old tokens to new tokens
# Order matters to avoid partial replacement issues (e.g. replace longer ones first if they share prefixes)
replacements = {
    "--color-neutral-900": "--neutral-900",
    "--color-neutral-700": "--neutral-700",
    "--color-neutral-500": "--neutral-500",
    "--color-neutral-400": "--neutral-400",
    "--color-neutral-300": "--neutral-300",
    "--color-neutral-200": "--neutral-200",
    "--color-neutral-100": "--neutral-100",
    "--color-neutral-0": "--neutral-0",
    
    "--color-surface-app": "--surface-app",
    "--color-surface-sidebar": "--surface-sidebar",
    "--color-surface-card": "--surface-card",
    "--color-surface-solid": "--surface-solid",
    "--color-surface-hover": "--surface-hover",
    
    "--color-text-strong": "--text-strong",
    "--color-text-muted": "--text-muted",
    "--color-text-soft": "--text-soft",
    
    "--color-border-subtle": "--border-subtle",
    "--color-border-strong": "--border-strong",
    "--stroke-subtle": "--border-default",
    
    "--color-primary-600": "--primary-600",
    "--color-primary-700": "--primary-700",
    "--color-primary": "--primary",
    
    "--color-state-emerald-bg": "--state-emerald-bg",
    "--color-state-emerald-fg": "--state-emerald-fg",
    "--color-state-blue-bg": "--state-blue-bg",
    "--color-state-blue-fg": "--state-blue-fg",
    "--color-state-amber-bg": "--state-amber-bg",
    "--color-state-amber-fg": "--state-amber-fg",
    "--color-state-violet-bg": "--state-violet-bg",
    "--color-state-violet-fg": "--state-violet-fg",
    
    "--color-info-soft": "--info-soft",
    "--color-info": "--info",
    "--color-success-soft": "--success-soft",
    "--color-success": "--success",
    "--color-warning": "--warning",
    "--color-danger": "--danger",
    
    "--color-status-red": "--status-red",
    "--color-status-cyan": "--status-cyan",
    "--color-status-purple": "--status-purple",
    "--color-status-pink": "--status-pink",
    "--color-status-green": "--status-green",
    "--color-status-orange": "--status-orange",
    "--color-status-indigo": "--status-indigo",
}

# Directories to ignore
ignore_dirs = [".git", "node_modules", ".next", ".gemini", "findash-2026"]
# Extensions to include
include_exts = [".css", ".tsx", ".ts", ".md", ".json"]

def rename_tokens_in_file(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
    except UnicodeDecodeError:
        return # Skip binary files

    original_content = content
    for old, new in replacements.items():
        content = content.replace(old, new)
    
    if content != original_content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated: {file_path}")

def walk_and_replace(root_dir):
    for root, dirs, files in os.walk(root_dir):
        # Filter directories in-place
        dirs[:] = [d for d in dirs if d not in ignore_dirs]
        
        for file in files:
            ext = os.path.splitext(file)[1].lower()
            if ext in include_exts:
                file_path = os.path.join(root, file)
                rename_tokens_in_file(file_path)

if __name__ == "__main__":
    project_root = "." # Runs from the root of the workspace
    print("Starting token renaming...")
    walk_and_replace(project_root)
    print("Finished.")
