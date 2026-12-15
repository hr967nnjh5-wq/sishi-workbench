// Patch the installed DSH 0.2.2 desktop client bundles (in a staging dir) into
// a four-season multi-pane workbench. Default is the native single pane; the
// user opens extra panes on demand from the 「并案」 picker. Reads pristine 0.2.2
// files from ../asar/app and writes the patched bundles to ../desk-port/bundle.
import fs from 'node:fs'
import path from 'node:path'

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const root = path.resolve(here, '..')
const appTree = process.env.DSH_DESKTOP_APP_TREE ?? path.join(root, 'asar', 'app')
const pristine = path.join(appTree, 'dsh', 'node_modules', '@deepseek-ai')
const out = process.argv[2] ?? path.join(here, 'desktop-bundle')
const dndCss = fs.readFileSync(path.join(here, 'desktop-dnd', 'pane-dnd.css'), 'utf8')
const dndJs = fs.readFileSync(path.join(here, 'desktop-dnd', 'pane-dnd.js'), 'utf8')
const panesCss = fs.readFileSync(path.join(here, 'desktop-panes', 'panes.css'), 'utf8')
const panesJs = fs.readFileSync(path.join(here, 'desktop-panes', 'panes.js'), 'utf8')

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

// 3) ui-layout: single pane by default; extra panes chosen by the user.
let layout = read('dsh-client-ui-layout')
layout = mustReplace(layout, 'const inject=[`slots`,`theme`,`locale`,`shortcuts`];',
  'const inject=[`slots`,`theme`,`locale`,`shortcuts`,`sessions`,`uiSession`];', 'layout inject')
layout = mustReplace(layout, 'init:()=>({panelInfo:{activePanelId:null},layoutInfo:{',
  'init:()=>({panes:[],panelInfo:{activePanelId:null},layoutInfo:{', 'layout init')
layout = mustReplace(layout, 'actions:{selectPanel:(d,panelId)=>{',
  'actions:{setPanes:(d,sessionIds)=>{d.panes=[...sessionIds]},selectPanel:(d,panelId)=>{', 'layout actions')
layout = mustReplace(layout, 'inject:()=>({hooks:{foldedLandscape}})',
  'inject:()=>({hooks:{foldedLandscape},paneBinding:sessionId=>ctx.uiSession.paneBinding(sessionId),paneCurrentId:()=>ctx.uiSession.adapter.current.getSnapshot().key})', 'layout register inject')

const oldMain = 'function MainPanel({usePanelInfo,renderSlot}){const panelId=usePanelInfo(info=>info.activePanelId);return(0,react_jsx_runtime.jsx)(`div`,{className:AppFrame_module_css_default.mainPanel,"data-global-panel":panelId!==null||void 0,children:renderSlot(`main`,{},{entryKey:panelId??`conversation`})})}'
const dndIife = 'const SDP_attachPaneDnd=(()=>{' + dndJs + ';return attachPaneDnd})();'
layout = mustReplace(layout, oldMain, dndIife + panesJs, 'layout MainPanel')
layout = mustReplace(layout, 'function AppFrame({useStore,useSessions,usePanelInfo,useFoldedLandscape,actions,renderSlot,t})',
  'function AppFrame({useStore,useSessions,usePanelInfo,useFoldedLandscape,actions,renderSlot,t,paneBinding,paneCurrentId})', 'AppFrame props')
const callFrom = 'jsx)(MainPanel,{usePanelInfo,renderSlot}),[usePanelInfo,renderSlot]'
const callTo = 'jsx)(MainPanel,{useStore,usePanelInfo,renderSlot,paneBinding,useSessions,actions,paneCurrentId}),[useStore,usePanelInfo,renderSlot,paneBinding,useSessions,actions,paneCurrentId]'
layout = mustReplace(layout, callFrom, callTo, 'MainPanel call')

const cssAnchor = '`;const tagId=`@deepseek-ai/dsh-client-ui-layout/AppFrame.module.css`'
layout = mustReplace(layout, cssAnchor, panesCss + dndCss + cssAnchor, 'layout css anchor')

fs.mkdirSync(path.join(out, 'session'), { recursive: true })
fs.mkdirSync(path.join(out, 'renderer'), { recursive: true })
fs.mkdirSync(path.join(out, 'layout'), { recursive: true })
fs.writeFileSync(path.join(out, 'session', 'client.js'), session)
fs.writeFileSync(path.join(out, 'renderer', 'client.js'), renderer)
fs.writeFileSync(path.join(out, 'layout', 'client.js'), layout)
console.log('patched:', { session: session.length, renderer: renderer.length, layout: layout.length })
