import fs from "fs";
import path from "path";

const root = "src/components/operations";

const replacements = [
  [/bg-\[#F4F5F7\]/g, "bg-gray-50 dark:bg-gray-900"],
  [/bg-\[#F8F9FB\]/g, ""],
  [/bg-\[#F3F4F6\]/g, "bg-gray-100 dark:bg-gray-900"],
  [/border-\[#E7B4EA\]/g, "border-brand-200 dark:border-brand-500/30"],
  [/text-\[#B370E4\]/g, "text-brand-500 dark:text-brand-400"],
  [/hover:bg-\[#FBF1FC\]/g, "hover:bg-brand-50 dark:hover:bg-brand-500/10"],
  [/hover:bg-\[#F9F1FD\]/g, "hover:bg-brand-50 dark:hover:bg-brand-500/10"],
  [/hover:text-\[#A45FD4\]/g, "hover:text-brand-600 dark:hover:text-brand-300"],
  [/hover:bg-\[#D85CD8\]/g, ""],
  [/hover:bg-\[#C45FD4\]/g, ""],
  [/bg-\[#FBF1FC\]/g, "bg-brand-50 dark:bg-brand-500/10"],
  [/border-\[#F0D3F2\]/g, "border-brand-100 dark:border-brand-500/20"],
  [/bg-\[#D875E0\]/g, "bg-brand-500 dark:bg-brand-400"],
  [/text-\[#D85CD8\]/g, "text-brand-500 dark:text-brand-400"],
  [/data-active:!border-\[#D85CD8\]/g, "data-active:!border-brand-500"],
  [/data-active:!text-\[#D85CD8\]/g, "data-active:!text-brand-500"],
  [/data-checked:border-\[#B370E4\]/g, "data-checked:border-brand-500"],
  [/data-checked:bg-\[#B370E4\]/g, "data-checked:bg-brand-500"],
  [/data-checked:hover:border-\[#A45FD4\]/g, "data-checked:hover:border-brand-600"],
  [/data-checked:hover:bg-\[#A45FD4\]/g, "data-checked:hover:bg-brand-600"],
  [/focus-visible:border-\[#B370E4\]/g, "focus-visible:border-brand-500"],
  [/data-active:\[&_svg\]:text-\[#B370E4\]/g, ""],
  [/disabled:bg-\[#F4F5F7\]/g, "disabled:bg-gray-50 dark:disabled:bg-gray-900"],
  [/bg-\[#E879E8\]/g, ""],
  [/bg-\[#E7B4EA\]/g, ""],
  [/disabled:bg-\[#E7B4EA\]/g, ""],
  [/disabled:text-white disabled:opacity-100/g, ""],
];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (full.endsWith(".tsx")) {
      let content = fs.readFileSync(full, "utf8");
      const original = content;
      for (const [pattern, replacement] of replacements) {
        content = content.replace(pattern, replacement);
      }
      content = content.replace(
        /className="([^"]*)\s{2,}([^"]*)"/g,
        'className="$1 $2"',
      );
      if (content !== original) fs.writeFileSync(full, content);
    }
  }
}

walk(root);
