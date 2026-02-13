import unusedImports from "eslint-plugin-unused-imports";

const eslintConfig = [
    {
        ignores: [".next/**", "out/**", "build/**", "node_modules/**"]
    },
    {
        plugins: {
            "unused-imports": unusedImports,
        },
        rules: {
            "no-console": ["warn", { allow: ["warn", "error"] }],
            "unused-imports/no-unused-imports": "error",
            "unused-imports/no-unused-vars": [
                "warn",
                {
                    "vars": "all",
                    "varsIgnorePattern": "^_",
                    "args": "after-used",
                    "argsIgnorePattern": "^_"
                }
            ]
        },
    },
];

export default eslintConfig;
