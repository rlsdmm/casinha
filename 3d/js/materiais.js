// Casinha 3D · os materiais. Um só tipo (Lambert, o mais barato que ainda tem luz e sombra) com quatro coisas a mais:
//  · mapa de luz visto de cima: abajur aceso à noite e a sombrinha de contato embaixo dos móveis, já calculados
//  · estampas do padroes.js escolhidas por vértice
//  · parede que abaixa: cada grupo de parede (deitada ou em pé, com rua ou cômodo de cada lado) tem a sua altura de corte
//  · brilho na peça que está embaixo do mouse ou do dedo
import { MeshLambertMaterial, MeshStandardMaterial, MeshDepthMaterial, Color, Vector4, DoubleSide, FrontSide } from "./tres.js?v=18";
import { PAD } from "./padroes.js?v=18";

export const GRUPOS = 8;
export const U = {
  uMapa: { value: null }, uOrigem: { value: new Vector4(0, 0, 1, 1) }, uPadroes: { value: null }, uLamp: { value: 0 },
  uSel: { value: -1 }, uSelF: { value: 0 }, uCorSel: { value: new Color("#fff4d6") }, uCorte: { value: new Float32Array(GRUPOS).fill(9) }, uAro: { value: new Color("#ffffff") }
};
const CORTE = `float tr_ = floor(aInfo.x + .0005), bs_ = (aInfo.x - tr_) * 10.; float ct_ = uCorte[int(tr_)];
  if (bs_ > .02 && bs_ > ct_ - .02) transformed.y = -4.; else transformed.y = min(transformed.y, ct_);`;

function remendo(sh, o){
  for (const k in U) sh.uniforms[k] = U[k];
  sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
attribute vec2 aInfo; uniform vec4 uOrigem; varying vec3 vLuz;
${o.pessoa ? "varying float vMolhado;" : ""}
#define FOLHA_ ${PAD.folha}.
${o.gente ? "" : "varying vec3 vPad; varying float vSel; uniform float uSel;"}
${o.parede ? `uniform float uCorte[${GRUPOS}];` : ""}`)
    .replace("#include <begin_vertex>", `#include <begin_vertex>
${o.pessoa ? "vMolhado = aInfo.x;" : ""}
${o.parede ? CORTE : ""}`)
    .replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
{ vec4 mp_ = modelMatrix * vec4(transformed, 1.); vec3 mn_ = normalize(mat3(modelMatrix) * objectNormal);
  vLuz = vec3((mp_.xz + mn_.xz * .17 - uOrigem.xy) * uOrigem.zw, mp_.y);
  ${o.gente ? "" : `vec3 an_ = abs(mn_); vPad = vec3((abs(aInfo.y - FOLHA_) < .5 ? mp_.xz + mp_.y * vec2(.62, .78) : an_.y > .6 ? mp_.xz : an_.x > an_.z ? mp_.zy : mp_.xy) * .5, aInfo.y); vSel = ${o.parede ? "abs(fract(aInfo.y) * 4096. - uSel - 1.) < .5 ? 1. : 0." : "abs(aInfo.x - uSel) < .5 ? 1. : 0."};`} }`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D uMapa; uniform float uLamp; varying vec3 vLuz; uniform vec3 uAro;
${o.pessoa ? "varying float vMolhado;" : ""}
${o.gente ? "" : "uniform mediump sampler2DArray uPadroes; varying vec3 vPad; varying float vSel; uniform float uSelF; uniform vec3 uCorSel;"}`)
    .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
${o.pessoa ? "roughnessFactor = mix(roughnessFactor, .16, clamp(vMolhado, 0., 1.));" : ""}`)
    .replace("#include <color_fragment>", `#include <color_fragment>
${o.gente ? "" : "diffuseColor.rgb *= texture(uPadroes, vec3(vPad.xy, floor(vPad.z + .01))).r * 2.;"}`)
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
export function materialSombraParede(){
  const m = new MeshDepthMaterial();
  m.onBeforeCompile = sh => {
    sh.uniforms.uCorte = U.uCorte;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
attribute vec2 aInfo; uniform float uCorte[${GRUPOS}];`).replace("#include <begin_vertex>", `#include <begin_vertex>
${CORTE}`);
  };
  m.customProgramCacheKey = () => "casinha-sombra-parede"; return m;
}
