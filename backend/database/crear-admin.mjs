// Crea el primer administrador en una base nueva.
// Uso (desde la carpeta backend): node database/crear-admin.mjs
// Usa la base configurada en DB_NAME del archivo .env.

import "dotenv/config";
import readline from "readline";
import bcrypt from "bcrypt";
import pkg from "pg";

const { Client } = pkg;

const MAX_ACTIVE_ADMINS = 2;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RULES = [
    { test: (value) => value.length >= 8, message: "mínimo 8 caracteres" },
    { test: (value) => /[A-Z]/.test(value), message: "una mayúscula" },
    { test: (value) => /[a-z]/.test(value), message: "una minúscula" },
    { test: (value) => /[0-9]/.test(value), message: "un número" },
    { test: (value) => /[^A-Za-z0-9]/.test(value), message: "un carácter especial" },
];

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();

const fail = (message) => {
    console.error(`\n${message}`);
    process.exit(1);
};

const readLine = async () => {
    const { value, done } = await lines.next();

    if (done) fail("Se canceló la creación del administrador.");

    return value;
};

const ask = async (question) => {
    process.stdout.write(question);

    return (await readLine()).trim();
};

// Pregunta sin mostrar lo que se escribe
const askHidden = async (question) => {
    process.stdout.write(question);

    const originalWrite = rl._writeToOutput;
    rl._writeToOutput = () => {};

    const answer = await readLine();

    rl._writeToOutput = originalWrite;
    process.stdout.write("\n");

    return answer;
};

const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

try {
    await client.connect();

    console.log(`Crear administrador en la base "${process.env.DB_NAME}"\n`);

    const activeAdmins = (
        await client.query(
            "SELECT COUNT(*)::int AS total FROM users WHERE LOWER(rol) = 'administrador' AND is_active = TRUE"
        )
    ).rows[0].total;

    if (activeAdmins >= MAX_ACTIVE_ADMINS) {
        fail(`Ya hay ${MAX_ACTIVE_ADMINS} administradores activos. No se creó ninguno.`);
    }

    const name = await ask("Nombre completo: ");
    if (name.length < 3) fail("El nombre debe tener mínimo 3 caracteres.");

    const email = (await ask("Correo electrónico: ")).toLowerCase();
    if (!EMAIL_REGEX.test(email)) fail("El correo electrónico no es válido.");

    const exists = (
        await client.query("SELECT 1 FROM users WHERE LOWER(user_email) = $1", [email])
    ).rowCount;
    if (exists) fail("El correo ya está registrado.");

    const address = await ask("Dirección: ");
    if (address.length < 5) fail("La dirección debe tener mínimo 5 caracteres.");

    const password = await askHidden("Contraseña: ");
    const missing = PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.message);
    if (missing.length > 0) fail(`La contraseña debe tener: ${missing.join(", ")}.`);

    const confirmation = await askHidden("Confirmar contraseña: ");
    if (confirmation !== password) fail("Las contraseñas no coinciden.");

    const passwordHash = await bcrypt.hash(password, 10);

    await client.query("BEGIN");

    const { rows } = await client.query(
        `
            INSERT INTO users (
                user_name,
                user_email,
                confirm_email,
                user_address,
                user_password,
                is_staff,
                is_active,
                is_superuser,
                rol
            )
            VALUES ($1, $2, $2, $3, $4, TRUE, TRUE, FALSE, 'administrador')
            RETURNING id;
        `,
        [name, email, address, passwordHash]
    );

    await client.query(
        `
            INSERT INTO user_groups (user_id, group_id)
            SELECT $1, group_id
            FROM groups
            WHERE LOWER(TRIM(group_name)) = 'administrador';
        `,
        [rows[0].id]
    );

    await client.query("COMMIT");

    console.log("\nAdministrador creado. Ya puede iniciar sesión (se le pedirá aceptar la política de datos).");
} catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    fail(`No fue posible crear el administrador: ${error.message}`);
} finally {
    rl.close();
    await client.end().catch(() => {});
}
