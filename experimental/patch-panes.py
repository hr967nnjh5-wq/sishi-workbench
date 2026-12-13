import io, re, sys, shutil, pathlib

ROOT = pathlib.Path(r"D:\dsh-table\asar\app\dsh\node_modules\@deepseek-ai")

def read(p): return io.open(p, encoding="utf-8").read()
def write(p, s): io.open(p, "w", encoding="utf-8", newline="\n").write(s)

def sub1(s, old, new, tag):
    n = s.count(old)
    assert n == 1, f"{tag}: count={n}"
    return s.replace(old, new)

# ---------- 1. renderer: export ScopeBindingProvider ----------
p = ROOT / "dsh-client-ui-renderer/lib/client.js"
s = read(p)
if "ScopeBindingProvider" not in s.split("exports.SlotRegistry")[0]:
    s = sub1(s, "exports.SlotRegistry=", "exports.ScopeBindingProvider=ScopeBindingProvider;exports.SlotRegistry=", "renderer export")
    write(p, s)
print("renderer ok")

# ---------- 2. session: expose UiSession service ----------
p = ROOT / "dsh-client-ui-session/lib/client.js"
s = read(p)
if "__dshPanesSession" not in s:
    s = sub1(s, "const service=new UiSession(ctx,ctx.sessions);",
             "const service=new UiSession(ctx,ctx.sessions);globalThis.__dshPanesSession=service;",
             "session expose")
    write(p, s)
print("session ok")

# ---------- 3. layout: pane host ----------
p = ROOT / "dsh-client-ui-layout/lib/client.js"
s = read(p)
if "sd-panes" in s:
    print("layout already patched")
else:
    s = sub1(s, "let _deepseek_ai_dsh_client_store=require(\"@deepseek-ai/dsh-client-store\");",
             "let _deepseek_ai_dsh_client_store=require(\"@deepseek-ai/dsh-client-store\");let sd_rdr=require(\"@deepseek-ai/dsh-client-ui-renderer\");",
             "layout require")

    old_main = ("function MainPanel({usePanelInfo,renderSlot}){const panelId=usePanelInfo(info=>info.activePanelId);"
                "return(0,react_jsx_runtime.jsx)(`div`,{className:AppFrame_module_css_default.mainPanel,"
                "\"data-global-panel\":panelId!==null||void 0,children:renderSlot(`main`,{},{entryKey:panelId??`conversation`})})}")
    assert s.count(old_main) == 1, "MainPanel anchor"

    new_main = r"""function sdSvc(){return globalThis.__dshPanesSession??null}
function sdBind(id){const svc=sdSvc();if(svc===null)return null;try{const t={sessionId:id,binding:svc.sessions.binding(id)};const r=svc.adapter.bindingSource(t);return r?.value??null}catch(e){return null}}
function sdTitle(map,id){const t=map?.[id]?.title;return typeof t===`string`&&t!==``?t:id}
function SdPaneBody({renderSlot}){return renderSlot(`main`,{},{entryKey:`conversation`})}
function SdPane({id,index,title,renderSlot,onClose}){const binding=sdBind(id);return(0,react_jsx_runtime.jsx)(`section`,{className:`sd-pane`,"data-pane-index":index,children:[(0,react_jsx_runtime.jsxs)(`header`,{className:`sd-pane-head`,children:[(0,react_jsx_runtime.jsx)(`span`,{className:`sd-pane-title`,title,children:title}),onClose!==void 0&&(0,react_jsx_runtime.jsx)(`button`,{type:`button`,className:`sd-pane-close`,title:`收起此案`,onClick:onClose,children:`×`})]}),(0,react_jsx_runtime.jsx)(`div`,{className:`sd-pane-body`,children:binding!==null?(0,react_jsx_runtime.jsx)(sd_rdr.ScopeBindingProvider,{binding,children:(0,react_jsx_runtime.jsx)(SdPaneBody,{renderSlot})}):(0,react_jsx_runtime.jsx)(`div`,{className:`sd-pane-empty`,children:`此案尚无对话`})})]})}
function SdPanesHost({usePanelInfo,useSessions,renderSlot}){const panelId=usePanelInfo(info=>info.activePanelId);const map=useSessions(state=>state.byId);const present=useSessions(state=>state.present??[]);const[panes,setPanes]=(0,react.useState)({ids:[],active:0});const cur=globalThis.__dshPanesSession?.current??null;const curId=cur?.sessionId??null;(0,react.useEffect)(()=>{if(panes.ids.length===0)return;const alive=panes.ids.filter(id=>map?.[id]!==void 0);if(alive.length!==panes.ids.length)setPanes(p=>({...p,ids:alive,active:Math.min(p.active,Math.max(0,alive.length-1))}))},[map]);if(panes.ids.length===0&&panelId===null)return(0,react_jsx_runtime.jsx)(`div`,{className:AppFrame_module_css_default.mainPanel,"data-global-panel":void 0,children:renderSlot(`main`,{})});const ids=panes.ids.length===0?(curId===null?[]:[curId]):panes.ids;const add=(id)=>{if(id===null||id===void 0)return;setPanes(p=>p.ids.includes(id)?p:{ids:[...p.ids,id],active:p.ids.length})};const close=(i)=>setPanes(p=>({ids:p.ids.filter((_,k)=>k!==i),active:Math.max(0,p.active-(i<=p.active?1:0))}));const others=(Array.isArray(present)&&present.length?present:Object.keys(map??{})).filter(id=>!ids.includes(id));return(0,react_jsx_runtime.jsxs)(`div`,{className:`sd-panes`,"data-panes":ids.length,children:[(0,react_jsx_runtime.jsxs)(`div`,{className:`sd-panes-bar`,children:[(0,react_jsx_runtime.jsx)(`span`,{className:`sd-panes-hint`,children:ids.length>1?`并案 ${ids.length}`:`一案`}),others.length>0&&(0,react_jsx_runtime.jsx)(`select`,{className:`sd-pane-pick`,value:``,onChange:e=>{add(e.target.value);e.target.value=``},children:[(0,react_jsx_runtime.jsx)(`option`,{value:``,children:`＋ 并置一案`}),...others.slice(0,24).map(id=>(0,react_jsx_runtime.jsx)(`option`,{value:id,children:sdTitle(map,id)},id))]})]}),(0,react_jsx_runtime.jsx)(`div`,{className:`sd-panes-row`,children:ids.map((id,i)=>(0,react_jsx_runtime.jsx)(SdPane,{id,index:i,title:sdTitle(map,id),renderSlot,onClose:ids.length>1?()=>close(i):void 0},id))})]})}
function MainPanel({usePanelInfo,useSessions,renderSlot}){return(0,react_jsx_runtime.jsx)(SdPanesHost,{usePanelInfo,useSessions,renderSlot})}"""
    s = s.replace(old_main, new_main)

    s = sub1(s, "(0,react_jsx_runtime.jsx)(MainPanel,{usePanelInfo,renderSlot})",
             "(0,react_jsx_runtime.jsx)(MainPanel,{usePanelInfo,useSessions,renderSlot})", "MainPanel jsx")

    pane_css = (".sd-panes{display:flex;flex-direction:column;min-height:0;height:100%}"
      ".sd-panes-bar{display:flex;align-items:center;gap:8px;padding:4px 10px 2px;color:var(--dsw-alias-label-secondary);font-size:12px}"
      ".sd-panes-hint{letter-spacing:.12em}"
      ".sd-pane-pick{font:inherit;font-size:11px;color:inherit;background:transparent;border:.5px solid var(--dsw-alias-border-l3);border-radius:999px;padding:1px 8px}"
      ".sd-panes-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;flex:1;min-height:0;padding:4px 10px 8px}"
      ".sd-pane{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;border-radius:10px;border:.5px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-base)}"
      ".sd-pane-head{display:flex;align-items:center;gap:8px;padding:3px 8px;border-bottom:.5px solid var(--dsw-alias-border-l3);font-size:12px;color:var(--dsw-alias-label-secondary)}"
      ".sd-pane-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}"
      ".sd-pane-close{border:0;background:transparent;color:inherit;cursor:pointer;font-size:14px;line-height:1;padding:0 4px}"
      ".sd-pane-body{flex:1;min-height:0;display:flex;overflow:hidden}"
      ".sd-pane-body>[data-slot=main]{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}"
      ".sd-pane-empty{flex:1;display:grid;place-items:center;color:var(--dsw-alias-label-tertiary);font-size:12px}"
      "@media (max-width:1100px){.sd-panes-row{grid-auto-flow:row;grid-auto-rows:minmax(0,1fr)}}")
    anchor = "const tagId=`@deepseek-ai/dsh-client-ui-layout/AppFrame.module.css`;"
    j = s.index("`;const tagId=")  # close of the css template literal
    s = s[:j] + pane_css + s[j:]
    write(p, s)
    print("layout patched", len(s))
