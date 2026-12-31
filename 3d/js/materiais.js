// Casinha 3D · os materiais. Um só tipo (Lambert, o mais barato que ainda tem luz e sombra) com quatro coisas a mais:
//  · mapa de luz visto de cima: abajur aceso à noite e a sombrinha de contato embaixo dos móveis, já calculados
//  · estampas do padroes.js escolhidas por vértice
//  · parede que abaixa: cada grupo de parede (deitada ou em pé, com rua ou cômodo de cada lado) tem a sua altura de corte
//  · brilho na peça que está embaixo do mouse ou do dedo
import { MeshLambertMaterial, MeshStandardMaterial, MeshDepthMaterial, Color, Vector4, DoubleSide, FrontSide } from "./tres.js?v=30";
import { PAD } from "./padroes.js?v=30";

export const GRUPOS = 8;
export const U = {
  uMapa: { value: null }, uOrigem: { value: new Vector4(0, 0, 1, 1) }, uPadroes: { value: null }, uLamp: { value: 0 },
  uSel: { value: -1 }, uSelF: { value: 0 }, uCorSel: { value: new Color("#fff4d6") }, uCorte: { value: new Float32Array(GRUPOS).fill(9) }, uAro: { value: new Color("#ffffff") },
  uDentro: { value: null }, uNeve: { value: 0 }, uMolha: { value: 0 }, uEstG: { value: new Vector4(1, 1, 1, 0) }, uEstF: { value: new Vector4(1, 1, 1, 0) } // o tempo lá fora: onde é dentro de casa, neve no chão, chão molhado e a cor da estação na grama e na folha
};
const SEM_CORTE = { value: new Float32Array(GRUPOS).fill(9) }; // alta = parede do andar de baixo vista lá de cima: nunca abaixa
const CORTE = `float tr_ = floor(aInfo.x + .0005), bs_ = (aInfo.x - tr_) * 10.; float ct_ = uCorte[int(tr_)];
  if (bs_ > .02 && bs_ > ct_ - .02) transformed.y = -4.; else transformed.y = min(transformed.y, ct_);`;

// estação, chão molhado e neve: só do lado de fora. Chão é o que está abaixo do piso da casa; o resto só pega neve no que olha pra cima
const CEU = `{ float fora_ = smoothstep(.45, .55, 1. - texture2D(uDentro, vLuz.xy).r), pad_ = floor(vPad.z + .01), ch_ = step(vLuz.z, -.012), gr_ = step(abs(pad_ - ${PAD.grama}.), .1), fo_ = step(abs(pad_ - ${PAD.folha}.), .1), lu_ = dot(diffuseColor.rgb, vec3(.3, .6, .1));
  diffuseColor.rgb = mix(diffuseColor.rgb, lu_ * uEstG.rgb, gr_ * uEstG.w); diffuseColor.rgb = mix(diffuseColor.rgb, lu_ * uEstF.rgb, fo_ * uEstF.w * max(fora_, step(2.3, vLuz.z)));
  diffuseColor.rgb *= 1. - .3 * uMolha * ch_ * fora_; if (uNeve > .01){ float gao_ = texture(uPadroes, vec3(vPad.xy * .45, ${PAD.grama}.)).r * 2. - 1., n_ = uNeve * fora_ * max(ch_, smoothstep(.3, .7, vCima)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.83, .87, .93), smoothstep(.15, .6, n_ + gao_ * .5 * (1. - n_)) * .97); } }`;
function remendo(sh, o){
  for (const k in U) sh.uniforms[k] = U[k]; if (o.alta) sh.uniforms.uCorte = SEM_CORTE;
  sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
attribute vec2 aInfo; uniform vec4 uOrigem; varying vec3 vLuz;
${o.pessoa ? "varying float vMolhado;" : ""}
#define FOLHA_ ${PAD.folha}.
#define SEMPRE_ ${PAD.sempre}.
${o.gente || o.parede ? "" : "varying float vCima;"}
${o.gente ? "" : "varying vec3 vPad; varying float vSel; uniform float uSel;"}
${o.parede ? `uniform float uCorte[${GRUPOS}];` : ""}`)
    .replace("#include <begin_vertex>", `#include <begin_vertex>
${o.pessoa ? "vMolhado = aInfo.x;" : ""}
${o.parede ? CORTE : ""}`)
    .replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
{ vec4 mp_ = modelMatrix * vec4(transformed, 1.); vec3 mn_ = normalize(mat3(modelMatrix) * objectNormal);
  vLuz = vec3((mp_.xz + mn_.xz * .17 - uOrigem.xy) * uOrigem.zw, mp_.y + (modelMatrix[3].y < -1.5 ? 2.6 : 0.)); // visto do andar de cima, o de baixo continua contando a altura do próprio chão
  ${o.gente ? "" : `vec3 an_ = abs(mn_); vPad = vec3((abs(aInfo.y - FOLHA_) < .5 || abs(aInfo.y - SEMPRE_) < .5 ? mp_.xz + mp_.y * vec2(.62, .78) : an_.y > .6 ? mp_.xz : an_.x > an_.z ? mp_.zy : mp_.xy) * .5, aInfo.y); vSel = ${o.parede ? "abs(fract(aInfo.y) * 4096. - uSel - 1.) < .5 ? 1. : 0." : "abs(aInfo.x - uSel) < .5 ? 1. : 0."};`}
  ${o.gente || o.parede ? "" : "vCima = mn_.y;"} }`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uMapa; uniform float uLamp; varying vec3 vLuz; uniform vec3 uAro;
${o.pessoa ? "varying float vMolhado;" : ""}
${o.gente ? "" : "uniform mediump sampler2DArray uPadroes; varying vec3 vPad; varying float vSel; uniform float uSelF; uniform vec3 uCorSel;"}
${o.gente || o.parede ? "" : "varying float vCima; uniform sampler2D uDentro; uniform float uNeve, uMolha; uniform vec4 uEstG, uEstF;"}`)
    .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
${o.pessoa ? "roughnessFactor = mix(roughnessFactor, .16, clamp(vMolhado, 0., 1.));" : ""}`)
    .replace("#include <color_fragment>", `#include <color_fragment>
${o.gente ? "" : "diffuseColor.rgb *= texture(uPadroes, vec3(vPad.xy, floor(vPad.z + .01))).r * 2.;"}
${o.gente || o.parede ? "" : CEU}`)
    .replace("#include <opaque_fragment>", `
{ vec4 lm_ = texture2D(uMapa, vLuz.xy); float al_ = clamp(vLuz.z / 2.6, 0., 1.);
  outgoingLight *= mix(lm_.a, 1., smoothstep(.0, .55, vLuz.z));
  outgoingLight += diffuseColor.rgb * lm_.rgb * uLamp * (1. - .5 * al_);
  float aro_ = 1. - max(dot(normal, normalize(vViewPosition)), 0.); aro_ *= aro_ * aro_;
  ${o.gente ? "outgoingLight += diffuseColor.rgb * uAro * aro_ * .55;" : "outgoingLight = mix(outgoingLight, uCorSel, vSel * uSelF * (.16 + aro_ * .6));"} }
#include <opaque_fragment>`);
}
// pessoa: pele, cabelo e roupa foscos (aspereza .86); só o olho (marca 1 no vértice) fica liso e pega brilho
export function material(o = {}){
  const m = o.pessoa ? new MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0 }) : new MeshLambertMaterial({ vertexColors: true, side: o.dupla ? DoubleSide : FrontSide, transparent: !!o.vidro, opacity: o.vidro || 1, depthWrite: !o.vidro });
  m.onBeforeCompile = sh => remendo(sh, o); m.customProgramCacheKey = () => "casinha-" + (o.parede ? "p" : "") + (o.gente ? "g" : "") + (o.pessoa ? "v" : "");
  return m;
}
// a sombra da parede também abaixa
export function materialSombraParede(alta){
  const m = new MeshDepthMaterial();
  m.onBeforeCompile = sh => {
    sh.uniforms.uCorte = alta ? SEM_CORTE : U.uCorte;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
attribute vec2 aInfo; uniform float uCorte[${GRUPOS}];`).replace("#include <begin_vertex>", `#include <begin_vertex>
${CORTE}`);
  };
  m.customProgramCacheKey = () => "casinha-sombra-parede"; return m;
}
