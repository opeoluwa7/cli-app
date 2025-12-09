import prompts from "prompts";
import fs from "fs";
import path from "path";
import kleur from "kleur";
import { TEMPLATE_DIR } from "./config.js";
async function main() {
    console.log(kleur.cyan("✨ create-app (offline project generator)"));
    // Ensure template directory exists
    if (!fs.existsSync(TEMPLATE_DIR)) {
        console.log(kleur.red("❌ Template directory not found:"));
        console.log(kleur.yellow(TEMPLATE_DIR));
        process.exit(1);
    }
    // Get all available templates inside the template directory
    const templates = fs
        .readdirSync(TEMPLATE_DIR)
        .filter((name) => fs.lstatSync(path.join(TEMPLATE_DIR, name)).isDirectory());
    if (templates.length === 0) {
        console.log(kleur.red("❌ No templates found inside:"));
        console.log(kleur.yellow(TEMPLATE_DIR));
        process.exit(1);
    }
    // Interactive template selection
    const { template } = await prompts({
        type: "select",
        name: "template",
        message: "Choose a project template",
        choices: templates.map((t) => ({
            title: t,
            value: t,
        })),
    });
    // Ask for project name
    const { projectName } = await prompts({
        type: "text",
        name: "projectName",
        message: "Project name:",
        validate: (value) => value.trim() === "" ? "Project name cannot be empty." : true,
    });
    const srcPath = path.join(TEMPLATE_DIR, template);
    const destPath = path.join(process.cwd(), projectName);
    // Prevent overwriting
    if (fs.existsSync(destPath)) {
        console.log(kleur.red(`❌ Directory '${projectName}' already exists in this folder!`));
        process.exit(1);
    }
    console.log(kleur.green(`📂 Creating project '${projectName}'...`));
    fs.cpSync(srcPath, destPath, {
        recursive: true,
    });
    console.log(kleur.green("✅ Project created successfully!"));
    console.log(kleur.blue(`➡️ cd ${projectName}`));
    console.log(kleur.blue("🚀 Ready to run immediately (offline)."));
}
main();
