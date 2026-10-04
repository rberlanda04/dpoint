// Fotos de evidência do Ponto de Campo (storage.rules): só a própria empresa ou o próprio
// trabalhador avulso lê e grava. As regras consultam o Firestore, então os dois emuladores rodam.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, setDoc } from "firebase/firestore";
import { ref, uploadString, getBytes } from "firebase/storage";

let env;
const DIR = "C:/dev/registro-de-ponto-em-campo/";
const FOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-testes",
    firestore: { rules: readFileSync(DIR + "firestore.rules", "utf8"), host: "127.0.0.1", port: 8085 },
    storage: { rules: readFileSync(DIR + "storage.rules", "utf8"), host: "127.0.0.1", port: 9199 },
  });
});
afterAll(async () => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "super_admins/S"), { ativo: true });
    await setDoc(doc(db, "empresa_admins/AdmA"), { empresa_id: "EA", ativo: true });
    await setDoc(doc(db, "empresa_admins/AdmB"), { empresa_id: "EB", ativo: true });
    await setDoc(doc(db, "funcionario_links/UFA1"), { funcionario_id: "FA1", empresa_id: "EA" });
    const st = ctx.storage();
    await uploadString(ref(st, "evidencias/EA/R1.jpg"), FOTO, "data_url");
    await uploadString(ref(st, "evidencias/pessoal/W1/S1.jpg"), FOTO, "data_url");
    await uploadString(ref(st, "evidencias/ANTIGO.jpg"), FOTO, "data_url");
  });
});

const st = (uid) => (uid ? env.authenticatedContext(uid).storage() : env.unauthenticatedContext().storage());

describe("fotos de evidência", () => {
  it("sem login não lê nem envia", async () => {
    await assertFails(getBytes(ref(st(null), "evidencias/EA/R1.jpg")));
    await assertFails(uploadString(ref(st(null), "evidencias/EA/R2.jpg"), FOTO, "data_url"));
  });
  it("conta qualquer não lê foto de empresa nem de trabalhador", async () => {
    await assertFails(getBytes(ref(st("X"), "evidencias/EA/R1.jpg")));
    await assertFails(getBytes(ref(st("X"), "evidencias/pessoal/W1/S1.jpg")));
    await assertFails(getBytes(ref(st("X"), "evidencias/ANTIGO.jpg")));
    await assertFails(uploadString(ref(st("X"), "evidencias/EA/R9.jpg"), FOTO, "data_url"));
  });
  it("admin de outra empresa não lê nem envia na empresa A", async () => {
    await assertFails(getBytes(ref(st("AdmB"), "evidencias/EA/R1.jpg")));
    await assertFails(uploadString(ref(st("AdmB"), "evidencias/EA/R9.jpg"), FOTO, "data_url"));
  });
  it("admin abre as fotos da empresa; funcionário envia, mas não abre nem lista as dos colegas", async () => {
    await assertSucceeds(getBytes(ref(st("AdmA"), "evidencias/EA/R1.jpg")));
    await assertSucceeds(uploadString(ref(st("UFA1"), "evidencias/EA/R2.jpg"), FOTO, "data_url"));
    await assertFails(getBytes(ref(st("UFA1"), "evidencias/EA/R1.jpg")));
  });
  it("evidência não é sobrescrita nem trocada por arquivo que não é imagem", async () => {
    await assertFails(uploadString(ref(st("AdmA"), "evidencias/EA/R1.jpg"), FOTO, "data_url"));
    await assertFails(uploadString(ref(st("UFA1"), "evidencias/EA/R3.jpg"), "texto", "raw", { contentType: "text/plain" }));
  });
  it("trabalhador avulso só mexe na própria pasta", async () => {
    await assertSucceeds(getBytes(ref(st("W1"), "evidencias/pessoal/W1/S1.jpg")));
    await assertSucceeds(uploadString(ref(st("W1"), "evidencias/pessoal/W1/S2.jpg"), FOTO, "data_url"));
    await assertFails(uploadString(ref(st("W1"), "evidencias/pessoal/W2/S1.jpg"), FOTO, "data_url"));
    await assertFails(getBytes(ref(st("W2"), "evidencias/pessoal/W1/S1.jpg")));
  });
  it("foto antiga (caminho plano) só o super admin lê por caminho", async () => {
    await assertSucceeds(getBytes(ref(st("S"), "evidencias/ANTIGO.jpg")));
    await assertFails(getBytes(ref(st("AdmA"), "evidencias/ANTIGO.jpg")));
  });
});
