// Testes das regras do Firestore do Ponto de Campo (C:\dev\registro-de-ponto-em-campo),
// no emulador local. Foco: ninguém vira admin ou funcionário de uma empresa sem convite,
// e uma empresa não enxerga nem altera dados de outra.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where } from "firebase/firestore";

let env;
const RULES = process.env.RULES || "C:/dev/registro-de-ponto-em-campo/firestore.rules";

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-ponto",
    firestore: { rules: readFileSync(RULES, "utf8"), host: "127.0.0.1", port: 8085 },
  });
});
afterAll(async () => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const s = (p, d) => setDoc(doc(db, p), d);
    await s("super_admins/S", { ativo: true, email: "dono@ponto.com" });
    await s("empresas/EA", { nome: "Construtora A" });
    await s("empresas/EB", { nome: "Construtora B" });
    await s("empresa_admins/AdmA", { uid: "AdmA", email: "adma@a.com", empresa_id: "EA", role: "empresa_admin", ativo: true });
    await s("empresa_admins/AdmB", { uid: "AdmB", email: "admb@b.com", empresa_id: "EB", role: "empresa_admin", ativo: true });
    await s("funcionarios/FA1", { nome: "Ana", email: "fa1@a.com", uid: "UFA1", empresa_id: "EA", status: "Ativo" });
    await s("funcionarios/FA2", { nome: "Bia", email: "fa2@a.com", uid: "UFA2", empresa_id: "EA", status: "Inativo" });
    await s("funcionarios/FB1", { nome: "Caio", email: "fb1@b.com", uid: "UFB1", empresa_id: "EB", status: "Ativo" });
    await s("funcionario_links/UFA1", { funcionario_id: "FA1", empresa_id: "EA" });
    await s("funcionario_links/UFA2", { funcionario_id: "FA2", empresa_id: "EA" });
    await s("funcionario_links/UFB1", { funcionario_id: "FB1", empresa_id: "EB" });
    await s("locais/LA", { empresa_id: "EA", nome_empresa: "Obra A" });
    await s("locais/LB", { empresa_id: "EB", nome_empresa: "Obra B" });
    await s("registros/RA", { empresa_id: "EA", id_funcionario: "FA1", id_local: "LA", tipo: "Check-in", data_hora: "2026-10-04T08:00:00Z", latitude_registro: -25.4 });
    await s("registros/RB", { empresa_id: "EB", id_funcionario: "FB1", id_local: "LB", tipo: "Check-in", data_hora: "2026-10-04T08:00:00Z" });
    await s("invitations/TOKADMINA", { token: "TOKADMINA", role: "empresa_admin", email: "novo@a.com", empresa_id: "EA", status: "pending" });
    await s("invitations/TOKFUNCA", { token: "TOKFUNCA", role: "funcionario", email: "nf@a.com", empresa_id: "EA", status: "pending" });
    await s("registro_audits/RA", { registroId: "RA", empresaId: "EA", serverComputedInside: false, clientClaimedInside: true, geofenceMismatch: true, distanceMeters: 850 });
    await s("registro_audits/RB", { registroId: "RB", empresaId: "EB", serverComputedInside: true, geofenceMismatch: false });
    await s("config/app_config", { exigirFoto: false });
    await s("config/super_admin_emails", { emails: ["dono@ponto.com"] });
  });
});

const como = (uid, email) => (uid ? env.authenticatedContext(uid, { email }).firestore() : env.unauthenticatedContext().firestore());

describe("sem login", () => {
  it("não lê nada da empresa", async () => {
    const db = como(null);
    for (const p of ["funcionarios/FA1", "locais/LA", "registros/RA", "empresa_admins/AdmA", "funcionario_links/UFA1", "config/app_config"]) {
      await assertFails(getDoc(doc(db, p)));
    }
  });
});

describe("intruso com conta qualquer (x@evil.com)", () => {
  const X = () => como("X", "x@evil.com");
  it("não se torna admin de uma empresa", async () => {
    await assertFails(setDoc(doc(X(), "empresa_admins/X"), { uid: "X", email: "x@evil.com", empresa_id: "EA", role: "empresa_admin", ativo: true }));
    await assertFails(setDoc(doc(X(), "empresa_admins/X"), { uid: "X", email: "x@evil.com", empresa_id: "EA", role: "empresa_admin", ativo: true, convite: "TOKADMINA" }));
  });
  it("não se torna funcionário de uma empresa", async () => {
    await assertFails(setDoc(doc(X(), "funcionarios/FX"), { uid: "X", email: "x@evil.com", empresa_id: "EA", status: "Ativo", nome: "x" }));
    await assertFails(setDoc(doc(X(), "funcionarios/FX"), { uid: "X", email: "x@evil.com", empresa_id: "EA", status: "Ativo", nome: "x", convite: "TOKFUNCA" }));
  });
  it("não lista convites, vínculos nem admins de empresas", async () => {
    await assertFails(getDocs(collection(X(), "invitations")));
    await assertFails(getDocs(collection(X(), "funcionario_links")));
    await assertFails(getDocs(collection(X(), "empresa_admins")));
    await assertSucceeds(getDocs(query(collection(X(), "empresa_admins"), where("email", "==", "x@evil.com"))));
  });
  it("não lê funcionários, locais e registros", async () => {
    await assertFails(getDoc(doc(X(), "funcionarios/FA1")));
    await assertFails(getDoc(doc(X(), "locais/LA")));
    await assertFails(getDoc(doc(X(), "registros/RA")));
  });
  it("não cria nem altera configuração global", async () => {
    await assertFails(setDoc(doc(X(), "config/qualquer"), { a: 1 }));
    await assertFails(setDoc(doc(X(), "config/app_config"), { exigirFoto: true }));
    await assertFails(getDoc(doc(X(), "config/super_admin_emails")));
  });
  it("não grava registro de ponto em nome de uma empresa", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => setDoc(doc(ctx.firestore(), "trabalhadores/X"), { nome: "x" }));
    await assertFails(setDoc(doc(X(), "registros/RX"), { empresa_id: "EA", id_funcionario: "X", id_local: "LA", tipo: "Check-in", data_hora: "2026-10-04T09:00:00Z", recebido_em: serverTimestamp() }));
  });
});

describe("admin de outra empresa (AdmB)", () => {
  const B = () => como("AdmB", "admb@b.com");
  it("não lê dados da empresa A", async () => {
    await assertFails(getDoc(doc(B(), "registros/RA")));
    await assertFails(getDoc(doc(B(), "locais/LA")));
    await assertFails(getDoc(doc(B(), "funcionarios/FA1")));
    await assertFails(getDoc(doc(B(), "funcionario_links/UFA1")));
    await assertFails(getDoc(doc(B(), "empresa_admins/AdmA")));
    await assertFails(getDoc(doc(B(), "empresas/EA")));
  });
  it("lista só o que é da própria empresa", async () => {
    await assertFails(getDocs(collection(B(), "invitations")));
    await assertFails(getDocs(collection(B(), "funcionario_links")));
    await assertFails(getDocs(collection(B(), "empresa_admins")));
    await assertSucceeds(getDocs(query(collection(B(), "invitations"), where("empresa_id", "==", "EB"))));
    await assertSucceeds(getDocs(query(collection(B(), "funcionario_links"), where("empresa_id", "==", "EB"))));
    await assertSucceeds(getDocs(query(collection(B(), "empresa_admins"), where("empresa_id", "==", "EB"))));
    await assertSucceeds(getDocs(query(collection(B(), "registros"), where("empresa_id", "==", "EB"))));
  });
  it("não mexe em convites, locais e configuração da empresa A", async () => {
    await assertFails(updateDoc(doc(B(), "invitations/TOKADMINA"), { email: "admb@b.com" }));
    await assertFails(setDoc(doc(B(), "invitations/NOVO"), { role: "empresa_admin", email: "admb2@b.com", empresa_id: "EA", status: "pending" }));
    await assertFails(updateDoc(doc(B(), "locais/LA"), { nome_empresa: "x" }));
    await assertFails(setDoc(doc(B(), "config/app_config"), { exigirFoto: true }));
    await assertFails(setDoc(doc(B(), "config/empresa_EA"), { exigirFoto: true }));
  });
  it("configura só a própria empresa e não troca de empresa", async () => {
    await assertSucceeds(setDoc(doc(B(), "config/empresa_EB"), { exigirFoto: true }));
    await assertSucceeds(setDoc(doc(B(), "invitations/NOVOB"), { role: "funcionario", email: "nf@b.com", empresa_id: "EB", status: "pending" }));
    await assertFails(updateDoc(doc(B(), "empresa_admins/AdmB"), { empresa_id: "EA" }));
    await assertFails(updateDoc(doc(B(), "empresa_admins/AdmB"), { role: "super_admin" }));
  });
});

describe("convidados legítimos", () => {
  it("admin convidado entra na empresa do convite, e só nela", async () => {
    const N = como("N", "novo@a.com");
    await assertFails(setDoc(doc(N, "empresa_admins/N"), { uid: "N", email: "novo@a.com", empresa_id: "EB", role: "empresa_admin", ativo: true, convite: "TOKADMINA" }));
    await assertSucceeds(setDoc(doc(N, "empresa_admins/N"), { uid: "N", email: "novo@a.com", empresa_id: "EA", role: "empresa_admin", ativo: true, convite: "TOKADMINA" }));
    await assertSucceeds(updateDoc(doc(N, "invitations/TOKADMINA"), { status: "used", used_at: "2026-10-04" }));
  });
  it("funcionário convidado cria o cadastro, o vínculo e marca o convite", async () => {
    const NF = como("NF", "nf@a.com");
    await assertSucceeds(getDocs(query(collection(NF, "invitations"), where("email", "==", "nf@a.com"), where("status", "==", "pending"))));
    await assertSucceeds(setDoc(doc(NF, "funcionarios/invite_NF"), { uid: "NF", nome: "Nova", cargo: "Funcionário", email: "nf@a.com", empresa_id: "EA", status: "Ativo", convite: "TOKFUNCA" }));
    await assertSucceeds(updateDoc(doc(NF, "invitations/TOKFUNCA"), { status: "used", used_at: "2026-10-04" }));
    await assertSucceeds(setDoc(doc(NF, "funcionario_links/NF"), { funcionario_id: "invite_NF", empresa_id: "EA" }));
  });
  it("convite vencido não vale", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => setDoc(doc(ctx.firestore(), "invitations/TOKVENCIDO"), { role: "funcionario", email: "velho@a.com", empresa_id: "EA", status: "pending", expires_ms: Date.now() - 1000 }));
    const V = como("V", "velho@a.com");
    await assertFails(setDoc(doc(V, "funcionarios/invite_V"), { uid: "V", nome: "v", email: "velho@a.com", empresa_id: "EA", status: "Ativo", convite: "TOKVENCIDO" }));
  });
  it("convite é lido pelo token (tela pública de aceite)", async () => {
    await assertSucceeds(getDoc(doc(como(null), "invitations/TOKFUNCA")));
  });
});

describe("funcionário", () => {
  const F = () => como("UFA1", "fa1@a.com");
  it("vê os locais da empresa e grava o próprio ponto", async () => {
    await assertSucceeds(getDoc(doc(F(), "locais/LA")));
    await assertSucceeds(getDoc(doc(F(), "registros/RA")));
    await assertSucceeds(setDoc(doc(F(), "registros/RA2"), { empresa_id: "EA", id_funcionario: "FA1", id_local: "LA", tipo: "Check-out", data_hora: "2026-10-04T17:00:00Z", recebido_em: serverTimestamp() }));
  });
  it("não registra ponto em nome de colega nem altera registros", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => setDoc(doc(ctx.firestore(), "funcionarios/FA3"), { nome: "Edu", empresa_id: "EA", status: "Ativo" }));
    await assertFails(setDoc(doc(F(), "registros/RA3"), { empresa_id: "EA", id_funcionario: "FA3", id_local: "LA", tipo: "Check-in", data_hora: "2026-10-04T08:00:00Z", recebido_em: serverTimestamp() }));
    await assertFails(updateDoc(doc(F(), "registros/RA"), { data_hora: "2026-10-04T07:00:00Z" }));
  });
  it("não grava ponto sem a hora do servidor nem com hora do servidor forjada", async () => {
    const base = { empresa_id: "EA", id_funcionario: "FA1", id_local: "LA", tipo: "Check-in", data_hora: "2026-10-04T08:00:00Z" };
    await assertFails(setDoc(doc(F(), "registros/RSEMHORA"), base));
    await assertFails(setDoc(doc(F(), "registros/RFORJADO"), { ...base, recebido_em: Timestamp.fromDate(new Date("2026-10-04T08:00:00Z")) }));
    await assertFails(setDoc(doc(F(), "registros/RTEXTO"), { ...base, recebido_em: "2026-10-04T08:00:00Z" }));
    await assertSucceeds(setDoc(doc(F(), "registros/RCERTO"), { ...base, recebido_em: serverTimestamp(), enviado_offline: false }));
  });
  it("vê só os próprios registros, não o GPS e a foto dos colegas", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => setDoc(doc(ctx.firestore(), "registros/RCOLEGA"), { empresa_id: "EA", id_funcionario: "FA2", id_local: "LA", tipo: "Check-in", data_hora: "2026-10-04T08:05:00Z", latitude_registro: -25.41 }));
    await assertFails(getDoc(doc(F(), "registros/RCOLEGA")));
    await assertFails(getDocs(query(collection(F(), "registros"), where("empresa_id", "==", "EA"))));
    await assertSucceeds(getDocs(query(collection(F(), "registros"), where("empresa_id", "==", "EA"), where("id_funcionario", "==", "FA1"))));
  });
  it("não vê a empresa B", async () => {
    await assertFails(getDoc(doc(F(), "registros/RB")));
    await assertFails(getDoc(doc(F(), "locais/LB")));
  });
  it("funcionário desativado não se reativa", async () => {
    await assertFails(updateDoc(doc(como("UFA2", "fa2@a.com"), "funcionarios/FA2"), { status: "Ativo" }));
  });
  it("não se promove a super admin", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => setDoc(doc(ctx.firestore(), "super_admins/UFA1"), { ativo: false }));
    await assertFails(updateDoc(doc(F(), "super_admins/UFA1"), { ativo: true }));
  });
});

describe("super admin", () => {
  it("vê e administra tudo", async () => {
    const S = como("S", "dono@ponto.com");
    await assertSucceeds(getDocs(collection(S, "empresa_admins")));
    await assertSucceeds(getDocs(collection(S, "invitations")));
    await assertSucceeds(getDoc(doc(S, "registros/RB")));
    await assertSucceeds(setDoc(doc(S, "config/app_config"), { exigirFoto: true }));
  });
});

describe("admin da empresa A (AdmA)", () => {
  it("administra a própria empresa", async () => {
    const A = como("AdmA", "adma@a.com");
    await assertSucceeds(getDocs(query(collection(A, "registros"), where("empresa_id", "==", "EA"))));
    await assertSucceeds(getDocs(query(collection(A, "funcionarios"), where("empresa_id", "==", "EA"))));
    await assertSucceeds(updateDoc(doc(A, "funcionarios/FA2"), { status: "Ativo" }));
    await assertSucceeds(setDoc(doc(A, "locais/LA2"), { empresa_id: "EA", nome_empresa: "Obra A2" }));
    await assertSucceeds(getDoc(doc(A, "empresas/EA")));
    await assertSucceeds(updateDoc(doc(A, "invitations/TOKADMINA"), { status: "expired" }));
  });
});

describe("conferência de cerca no servidor (registro_audits)", () => {
  it("admin lista só as da própria empresa", async () => {
    const A = como("AdmA", "adma@a.com");
    await assertSucceeds(getDocs(query(collection(A, "registro_audits"), where("empresaId", "==", "EA"))));
    await assertSucceeds(getDoc(doc(A, "registro_audits/RA")));
    await assertFails(getDocs(query(collection(A, "registro_audits"), where("empresaId", "==", "EB"))));
    await assertFails(getDocs(collection(A, "registro_audits")));
    await assertFails(getDoc(doc(A, "registro_audits/RB")));
  });
  it("funcionário e conta qualquer não leem; ninguém grava pelo app", async () => {
    const F = como("UFA1", "fa1@a.com");
    await assertFails(getDoc(doc(F, "registro_audits/RA")));
    await assertFails(getDocs(query(collection(F, "registro_audits"), where("empresaId", "==", "EA"))));
    await assertFails(getDoc(doc(como("X", "x@evil.com"), "registro_audits/RA")));
    await assertFails(setDoc(doc(como("AdmA", "adma@a.com"), "registro_audits/RA"), { geofenceMismatch: false }));
    await assertSucceeds(getDocs(collection(como("S", "dono@ponto.com"), "registro_audits")));
  });
});
