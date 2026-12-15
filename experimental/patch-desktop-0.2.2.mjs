// Patch the installed DSH 0.2.2 desktop client bundles (in a staging dir) into
// the four-season composed conversation workbench. Reads pristine 0.2.2 files
// from ../asar/app (the unpacked copy of the shipped app.asar) and writes the
// patched bundles to ../desk-port/bundle/*/client.js. Never touches the
// running installation.
import fs from 'node:fs'
import path from 'node:path'

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const root = path.resolve(here, '..', '..')
const pristine = path.join(root, 'asar', 'app', 'dsh', 'node_modules', '@deepseek-ai')
const out = path.join(root, 'desk-port', 'bundle')
const dndCss = fs.readFileSync(path.join(here, 'desktop-dnd', 'pane-dnd.css'), 'utf8')
const dndJs = fs.readFileSync(path.join(here, 'desktop-dnd', 'pane-dnd.js'), 'utf8')

const read = (pkg) => fs.readFileSync(path.join(pristine, pkg, 'lib', 'client.js'), 'utf8')
const mustReplace = (src, from, to, label) => {
  if (typeof from === 'string' ? !src.includes(from) : !from.test(src)) throw new Error(`anchor not found: ${label}`)
  return src.replace(from, to)
}

// 1) ui-session: retained per-session bindings for composed panes.
let session = read('dsh-client-ui-session')
session = mustReplace(session,
  'renderArea:renderSessionArea};ctx.effect(',
  'renderArea:renderSessionArea},this.panes=new Map;ctx.effect(', 'session ctor')
session = mustReplace(session,
  'this.disposeMainRetain();const records=',
  'this.disposeMainRetain();for(const pane of this.panes.values())pane.release();this.panes.clear();const records=', 'session teardown')
const paneBinding = 'paneBinding(sessionId){const cached=this.panes.get(sessionId);if(cached!==void 0)return cached.source;const source=createBindingSource(this.absent.value);const reference=this.sessions.retain(sessionId,{source:`paneView`});const sync=()=>{const owner=this.sessions.binding(sessionId);const value=owner===void 0?this.absent.value:this.sourceFor(owner).value;if(value===source.value)return;source.value=value;(0,_deepseek_ai_dsh_client_store.notifySubscribers)(source.listeners,`[ui-session] pane binding`)};const unsubscribe=this.sessions.list.subscribe(sync);sync();this.panes.set(sessionId,{source,release:()=>{unsubscribe();reference.release()}});return source}'
session = mustReplace(session, 'bindingSource(reference){', paneBinding + 'bindingSource(reference){', 'session bindingSource')

// 2) ui-renderer: SlotOutlet honours an explicit per-outlet scope binding.
let renderer = read('dsh-client-ui-renderer')
const oldOutlet = 'function SlotOutlet({slotKey,ownerProps,opts,declaredInline}){const host=useHost();(0,react.useSyncExternalStore)(fn=>host.subscribe(slotKey,fn),()=>host.getVersion(slotKey));useLocaleRevision(host.locale);const scopeBinding=useScopeBinding();const spec=host.specOf(slotKey);return(0,react_jsx_runtime.jsx)((spec===void 0?declaredInline:spec.inline===true)?`span`:`div`,{"data-slot":slotKey,style:ANCHOR_STYLE,children:spec===void 0?null:renderOutletContent(host,slotKey,ownerProps,opts,scopeBinding,spec)})}'
const newOutlet = 'function useExplicitScopeBinding(source){const subscribe=(0,react.useCallback)(notify=>source===void 0?()=>{}:source.subscribe(notify),[source]);const read=(0,react.useCallback)(()=>source===void 0?void 0:source.getSnapshot(),[source]);return(0,react.useSyncExternalStore)(subscribe,read,read)}' +
  'function SlotOutlet({slotKey,ownerProps,opts,declaredInline}){const host=useHost();(0,react.useSyncExternalStore)(fn=>host.subscribe(slotKey,fn),()=>host.getVersion(slotKey));useLocaleRevision(host.locale);const explicitScopeBinding=useExplicitScopeBinding(opts===void 0?void 0:opts.scopeBinding);const inheritedScopeBinding=useScopeBinding();const scopeBinding=explicitScopeBinding===void 0?inheritedScopeBinding:explicitScopeBinding;const spec=host.specOf(slotKey);return(0,react_jsx_runtime.jsx)((spec===void 0?declaredInline:spec.inline===true)?`span`:`div`,{"data-slot":slotKey,style:ANCHOR_STYLE,children:spec===void 0?null:(0,react_jsx_runtime.jsx)(ScopeBindingProvider,{binding:scopeBinding,children:renderOutletContent(host,slotKey,ownerProps,opts,scopeBinding,spec)})})}'
renderer = mustReplace(renderer, oldOutlet, newOutlet, 'renderer SlotOutlet')

// 3) ui-layout: compose the main outlet into up to four panes, one per season.
let layout = read('dsh-client-ui-layout')
layout = mustReplace(layout, 'const inject=[`slots`,`theme`,`locale`,`shortcuts`];',
  'const inject=[`slots`,`theme`,`locale`,`shortcuts`,`sessions`,`uiSession`];', 'layout inject')
layout = mustReplace(layout, 'init:()=>({panelInfo:{activePanelId:null},layoutInfo:{',
  'init:()=>({panes:[],panelInfo:{activePanelId:null},layoutInfo:{', 'layout init')
layout = mustReplace(layout, 'actions:{selectPanel:(d,panelId)=>{',
  'actions:{setPanes:(d,sessionIds)=>{d.panes=[...sessionIds]},selectPanel:(d,panelId)=>{', 'layout actions')
const syncPanes = 'const syncPanes=()=>{const snapshot=ctx.sessions.list.getSnapshot();const byId=snapshot.byId;const currentId=ctx.uiSession.adapter.current.getSnapshot().key;const cwd=currentId===void 0?void 0:byId[currentId]?.cwd;const others=Object.values(byId).filter(row=>row.id!==void 0&&row.id!==currentId);const chosen=[];const seen=new Set([cwd??``]);for(const row of others){const workspace=row.cwd??``;if(seen.has(workspace))continue;seen.add(workspace);chosen.push(row.id);if(chosen.length===3)break}for(const row of others){if(chosen.length===3)break;if(!chosen.includes(row.id))chosen.push(row.id)}instance.actions.setPanes(chosen)};const disposePanes=ctx.sessions.list.subscribe(syncPanes);syncPanes();'
layout = mustReplace(layout, 'const disposePanelInfo=ctx.slots.provideRoot({hooks:{panelInfo:layout.panelInfo}});',
  'const disposePanelInfo=ctx.slots.provideRoot({hooks:{panelInfo:layout.panelInfo}});' + syncPanes, 'layout provideRoot')
layout = mustReplace(layout, 'disposePanels();disposeRegistration();disposePanelInfo();disposeService()',
  'disposePanels();disposeRegistration();disposePanelInfo();disposePanes();disposeService()', 'layout teardown')
layout = mustReplace(layout, 'inject:()=>({hooks:{foldedLandscape}})',
  'inject:()=>({hooks:{foldedLandscape},paneBinding:sessionId=>ctx.uiSession.paneBinding(sessionId)})', 'layout register inject')

const oldMain = 'function MainPanel({usePanelInfo,renderSlot}){const panelId=usePanelInfo(info=>info.activePanelId);return(0,react_jsx_runtime.jsx)(`div`,{className:AppFrame_module_css_default.mainPanel,"data-global-panel":panelId!==null||void 0,children:renderSlot(`main`,{},{entryKey:panelId??`conversation`})})}'
const newMain = 'function SdPaneSlot({sessionId,paneBinding,renderSlot}){const source=paneBinding(sessionId);const subscribe=(0,react.useCallback)(notify=>source.subscribe(notify),[source]);const read=(0,react.useCallback)(()=>source.getSnapshot(),[source]);const snap=(0,react.useSyncExternalStore)(subscribe,read,read);if(snap===void 0||snap.key===void 0)return react.createElement(`div`,{className:`sdp-wait`},`载入此案…`);return renderSlot(`main`,{},{entryKey:`conversation`,scopeBinding:source})}' +
  'function MainPanel({useStore,usePanelInfo,renderSlot,paneBinding}){const panelId=usePanelInfo(info=>info.activePanelId);const panes=useStore(state=>state.panes===void 0?[]:state.panes);const gridRef=react.useRef(null);react.useEffect(()=>{const g=gridRef.current;if(g===null)return;return SDP_attachPaneDnd(g)},[panes.length,panelId]);const [collapsed,setCollapsed]=react.useState(()=>{try{const v=JSON.parse(localStorage.getItem(`sdp.collapsed`)||`[]`);return Array.isArray(v)?v:[]}catch{return []}});const toggle=react.useCallback(key=>{setCollapsed(prev=>{const next=prev.includes(key)?prev.filter(x=>x!==key):prev.concat(key);try{localStorage.setItem(`sdp.collapsed`,JSON.stringify(next))}catch{}return next})},[]);const main=renderSlot(`main`,{},{entryKey:panelId??`conversation`});if(panelId!==null||panes.length===0)return react.createElement(`div`,{className:AppFrame_module_css_default.mainPanel,"data-global-panel":panelId!==null?true:void 0},main);const SEASONS=[`春案`,`夏案`,`秋案`,`冬案`];const renderPane=(key,index,child)=>{const isCollapsed=collapsed.includes(key);const season=SEASONS[index]||`案`;return react.createElement(`div`,{key:key,className:`sdp-pane sdp-pane-`+(index+1)+(isCollapsed?` is-collapsed`:``),"data-pane-index":index,"data-pane-session":key,"data-collapsed":isCollapsed?`true`:void 0,onClick:isCollapsed?()=>toggle(key):void 0},react.createElement(`button`,{type:`button`,className:`sdp-toggle`,title:isCollapsed?`展开`+season:`收起`+season,"aria-label":isCollapsed?`展开`+season:`收起`+season,"aria-expanded":isCollapsed?`false`:`true`,onClick:event=>{event.stopPropagation();toggle(key)}},isCollapsed?`展`:`收`),react.createElement(`div`,{className:`sdp-rail`,"aria-hidden":`true`},react.createElement(`span`,{className:`sdp-rail-seal`},season),react.createElement(`span`,{className:`sdp-rail-hint`},`展`)),child)};return react.createElement(`div`,{className:AppFrame_module_css_default.mainPanel,"data-panes":true},react.createElement(`div`,{className:`sdp-grid`,ref:gridRef},renderPane(`current`,0,main),panes.map((sid,i)=>renderPane(sid,i+1,react.createElement(SdPaneSlot,{sessionId:sid,paneBinding:paneBinding,renderSlot:renderSlot}))))) }'
const dndIife = 'const SDP_attachPaneDnd=(()=>{' + dndJs + ';return attachPaneDnd})();'
layout = mustReplace(layout, oldMain, dndIife + newMain, 'layout MainPanel')
layout = mustReplace(layout, 'function AppFrame({useStore,useSessions,usePanelInfo,useFoldedLandscape,actions,renderSlot,t})',
  'function AppFrame({useStore,useSessions,usePanelInfo,useFoldedLandscape,actions,renderSlot,t,paneBinding})', 'AppFrame props')
const mainCallRe = /jsx\)\(MainPanel,\{usePanelInfo,renderSlot\}\)([^\n]{0,120})/
const m = layout.match(mainCallRe)
if (!m) throw new Error('anchor not found: MainPanel call')
layout = layout.replace(mainCallRe, 'jsx)(MainPanel,{useStore,usePanelInfo,renderSlot,paneBinding})$1'.replace('$1', m[1].replace('[usePanelInfo,renderSlot]', '[useStore,usePanelInfo,renderSlot,paneBinding]')))

const paneCss = '.sdp-grid{display:flex;flex:1;min-width:0;min-height:0;min-height:0}.sdp-pane{display:flex;flex-direction:column;flex:1 1 0;min-width:0;min-height:0;overflow:hidden;position:relative}.sdp-pane+.sdp-pane{border-inline-start:1px solid var(--dsw-alias-border-l2)}.sdp-pane>[data-slot=main]{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0}.sdp-wait{display:flex;align-items:center;justify-content:center;flex:1;color:var(--dsw-alias-label-tertiary);font:13px var(--dsw-font-family-brand,serif);letter-spacing:.2em}.sdp-pane::before{position:absolute;inset-block-start:10px;inset-inline-end:14px;z-index:20;padding:1px 6px;border:1px solid var(--dsw-alias-border-l2);border-radius:3px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);font:10px/1.6 var(--dsw-font-family-brand,serif);letter-spacing:.12em;pointer-events:none}.sdp-pane-1::before{content:"春案"}.sdp-pane-2::before{content:"夏案"}.sdp-pane-3::before{content:"秋案"}.sdp-pane-4::before{content:"冬案"}.sdp-pane::after{content:"";position:absolute;inset:0;z-index:9;pointer-events:none;mix-blend-mode:multiply;background:linear-gradient(180deg,rgb(127 161 122/8%),transparent 34%),radial-gradient(120% 55% at 50% 100%,rgb(127 161 122/7%),transparent 70%)}.sdp-pane-2::after{background:linear-gradient(180deg,rgb(88 148 168/8%),transparent 34%),radial-gradient(120% 55% at 50% 100%,rgb(88 148 168/7%),transparent 70%)}.sdp-pane-3::after{background:linear-gradient(180deg,rgb(196 142 72/9%),transparent 34%),radial-gradient(120% 55% at 50% 100%,rgb(196 142 72/8%),transparent 70%)}.sdp-pane-4::after{background:linear-gradient(180deg,rgb(122 132 158/9%),transparent 34%),radial-gradient(120% 55% at 50% 100%,rgb(122 132 158/8%),transparent 70%)}.sdp-toggle{position:absolute;inset-block-start:50%;inset-inline-start:0;transform:translateY(-50%);z-index:30;width:20px;height:52px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-inline-start:0;border-radius:0 8px 8px 0;box-shadow:2px 1px 6px rgba(60,40,20,.10);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:12px/1 var(--dsw-font-family-brand,serif);cursor:pointer;opacity:.92;transition:opacity .16s ease,background .16s ease}.sdp-pane:hover .sdp-toggle,.sdp-toggle:focus-visible{opacity:1}.sdp-toggle:hover{background:var(--dsw-alias-bg-layer-3)}.sdp-rail{display:none}.sdp-pane.is-collapsed{flex:0 0 46px;width:46px;min-width:46px;max-width:46px;cursor:pointer;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 55%,transparent)}.sdp-pane.is-collapsed::before,.sdp-pane.is-collapsed::after{display:none}.sdp-pane.is-collapsed>:not(.sdp-rail):not(.sdp-toggle){display:none!important}.sdp-pane.is-collapsed .sdp-toggle{display:none}.sdp-pane.is-collapsed .sdp-rail{display:flex;position:absolute;inset:0;flex-direction:column;align-items:center;justify-content:space-between;padding-block:16px;pointer-events:none;color:var(--dsw-alias-label-secondary);font-family:var(--dsw-font-family-brand,serif)}.sdp-rail-seal{writing-mode:vertical-rl;font-size:13px;letter-spacing:.28em}.sdp-rail-hint{font-size:11px;letter-spacing:.1em;opacity:.6;border:1px solid var(--dsw-alias-border-l2);border-radius:3px;padding-block:4px;padding-inline:3px}'
const cssAnchor = '`;const tagId=`@deepseek-ai/dsh-client-ui-layout/AppFrame.module.css`'
layout = mustReplace(layout, cssAnchor, paneCss + dndCss + cssAnchor, 'layout css anchor')

fs.mkdirSync(path.join(out, 'session'), { recursive: true })
fs.mkdirSync(path.join(out, 'renderer'), { recursive: true })
fs.mkdirSync(path.join(out, 'layout'), { recursive: true })
fs.writeFileSync(path.join(out, 'session', 'client.js'), session)
fs.writeFileSync(path.join(out, 'renderer', 'client.js'), renderer)
fs.writeFileSync(path.join(out, 'layout', 'client.js'), layout)
console.log('patched:', { session: session.length, renderer: renderer.length, layout: layout.length })
