(() => { 'use strict';
const sfx=n=>typeof WakeariAudio!=='undefined'&&WakeariAudio.playSfx(n),bgm=s=>typeof WakeariAudio!=='undefined'&&WakeariAudio.setScene(s),bgmPause=p=>typeof WakeariAudio!=='undefined'&&WakeariAudio.setPaused(p);
let lastShellScreen='';
const notifyShellScreen=()=>{if(typeof window==='undefined'||window.parent===window)return;const m=$('modal');const scr=m&&!m.classList.contains('hidden')&&m.classList.contains('wake-title-screen')?'title':typeof StoryUI!=='undefined'&&StoryUI.isOpen()?'story':'game';if(scr===lastShellScreen)return;lastShellScreen=scr;try{window.parent.postMessage({type:'wakeari-screen-state',screen:scr},window.location.origin&&window.location.origin!=='null'?window.location.origin:'*')}catch{}};
const syncGuide=()=>{notifyShellScreen();return typeof WakeariGuide!=='undefined'&&WakeariGuide.syncLive({sessionActive,wave:S?.wave,phase:S?.phase,activeTab,mode,tiles:S?.tiles,rooms:S?.rooms,units:S?.units,equip:S?.equip,money:S?.money,connected:typeof bfs==='function'?!!bfs(ENTRY,OFFICE):false,storyOpen:typeof StoryUI!=='undefined'&&StoryUI.isOpen(),modalOpen:!$('modal').classList.contains('hidden')})},maybeOpenFirstGuide=()=>typeof WakeariGuide!=='undefined'&&WakeariGuide.maybeAutoOpenFirst();
const W=20,H=12,ENTRY=5*W,OFFICE=5*W+W-2,dirs=[-W,1,W,-1];
const TYPES={
 pak:{name:'パクゾー',icon:'🍖',size:[3,3],limit:1,unlock:1,cost:25,hp:75,atk:18,range:4,interval:.9,move:.53,desc:'敵を追いかけて攻撃。3回噛むと3秒お昼寝。'},
 bibi:{name:'ビビリーヌ',icon:'🐰',size:[3,3],limit:1,unlock:1,cost:20,hp:36,atk:2,range:5,interval:1.8,move:.46,desc:'敵を発見すると逃げて警報。悲鳴で近くの敵に5ダメージ。'},
 dos:{name:'ドスンガ',icon:'🦍',size:[5,4],limit:1,unlock:2,cost:40,hp:105,atk:27,range:3,interval:1.7,move:.8,desc:'騒音・戦闘で覚醒。音へ向かって歩き範囲攻撃し、自室に帰って眠る。'},
 pika:{name:'ピカピカリ',icon:'🧹',size:[3,4],limit:1,unlock:6,cost:35,hp:45,atk:2,range:6,interval:2,move:.55,desc:'設備を修理・強化。強化した一部の設備が追加ダメージを与える。'},
 mie:{name:'ミエッパ',icon:'✨',size:[4,4],limit:1,unlock:9,cost:45,hp:60,atk:4,range:4,interval:1.2,move:.6,desc:'仲間の近くで見栄を張り攻撃力9・追撃8。自慢の部屋へ敵を5秒間誘い、入口到達で10ダメージ（12秒間隔）。'},
 mayo:{name:'マヨイモ',icon:'🍄',size:[4,2],limit:1,unlock:12,cost:30,hp:50,atk:3,range:8,interval:1.5,move:.58,desc:'巡回し毒胞子を残す。敵を30％減速し3秒間毒状態にする。'}
};
const ENEMIES={
 y:{name:'新人ヨシダ',icon:'👷',hp:35,atk:5,interval:1.4,move:1,reward:10,ability:'特殊能力なし',route:'右折→直進→左折→後退を優先して探索'},
 g:{name:'ベテラン・ゲン',icon:'👷‍♂️',hp:70,atk:8,interval:1.2,move:.85,reward:20,ability:'トゲ罠・落とし穴を見抜き、自分だけ効果を回避',route:'未探索通路を優先し行き止まりを記憶。安全な迂回路を優先'},
 h:{name:'ハカリさん',icon:'📐',hp:45,atk:4,interval:1.5,move:1.15,reward:15,ability:'3マス以内の味方の移動速度+15%、最短経路を案内',route:'最短経路を把握し仲間を案内'},
 d:{name:'クラッシャー権田',icon:'🔨',hp:130,atk:12,interval:1.6,move:.65,reward:25,ability:'隣接する設備を破壊',route:'直進→右折→左折→後退を優先して探索'},
 k:{name:'ハンコ主任',icon:'📋',hp:80,atk:6,interval:1.5,move:.9,reward:30,ability:'3マス以内の味方の攻撃頻度・作業速度+20%',route:'近くの部下を追従、いなければ直進優先'},
 t:{name:'部長・立花',icon:'🧑‍💼',hp:300,atk:15,interval:1.8,move:.75,reward:80,ability:'トゲ耐性50%、作業1.5倍、周囲の攻撃力+10%',route:'管理室への最短経路を把握'}
};
const EQUIPMENT={
 spike:{name:'トゲ罠',cost:15,unlock:1,limit:Infinity,desc:'踏んだ敵に20ダメージ。クラッシャー権田にはさらに5ダメージ。',image:'trap_spike.png'},
 noise:{name:'騒音装置',cost:15,unlock:1,limit:Infinity,desc:'ドスンガを起こし、範囲内の敵に5ダメージ。',image:'trap_noise.png'},
 sticky:{name:'ネバネバ床',cost:30,unlock:4,limit:3,desc:'踏んだ敵に5ダメージ、3秒間40％減速（再発動5秒）。',image:'trap_sticky.png'},
 fake_sign:{name:'偽の案内看板',cost:40,unlock:6,limit:2,desc:'分岐で誘導し、その敵が次の分岐へ達すると8ダメージ。',image:'trap_fake_sign.png'},
 pitfall:{name:'落とし穴',cost:60,unlock:9,limit:2,desc:'踏んだ敵に15ダメージ、2秒間停止。使い切り。',image:'trap_pitfall.png'},
 haunted_tv:{name:'おばけテレビ',cost:80,unlock:12,limit:1,desc:'通路距離2の敵を押し戻し10ダメージ（再発動12秒）。',image:'trap_haunted_tv.png'},
 lunchbox:{name:'大家さんの差し入れ箱',cost:60,unlock:9,limit:2,desc:'住人の部屋の空き床にも設置可能。通路距離3以内のHP50％以下の住人を20回復。1侵攻2回まで／10秒待機。ピカピカリ強化中は30回復。',image:'trap_lunchbox.png'}
};
const STAGE_DATA=[
 ['はじめての立ち退き通知',{y:4},20,'パクゾーは3回かみつくと眠ります。寝ている間の通路にも注意しましょう！'],
 ['新人研修、大失敗',{y:6},20,'ヨシダが3人ずつ、時間差で侵入します。住人をどこに配置するかが大切です！'],
 ['ベテラン、出勤',{y:4,g:1},20,'ヨシダの後ろからゲンが登場！ ゲンは危険な罠を見抜いて自分だけ回避します。'],
 ['地下測量にご協力を',{y:4,h:1},30,'ハカリさん登場！ 周囲の業者の移動速度を上げます。'],
 ['近道はどちらですか？',{y:5,g:1,h:1},30,'移動支援と罠解除に注意。'],
 ['現場判断でお願いします',{y:6,g:2,h:1},30,'複数の役割を持つ業者が侵入。'],
 ['解体担当、権田です',{y:4,d:1},40,'クラッシャー権田登場！ 設備を破壊する強敵です。'],
 ['工事は順調ですか？',{y:5,g:2,d:1},40,'解除と設備破壊が同時に発生。'],
 ['壁なんて飾りです',{y:4,h:2,d:2},40,'高耐久の権田が移動支援を受けます。'],
 ['ハンコ主任の現場視察',{y:6,k:1},50,'ハンコ主任登場！ 周囲の攻撃・管理室作業を強化します。'],
 ['本日中にお願いします',{g:3,h:2,k:1},50,'支援能力が重なる混成隊。'],
 ['全員、残業です！',{y:8,g:2,d:2,k:1},50,'複数の隊列で侵入します。'],
 ['最終通告のお知らせ',{y:6,g:3,h:2,k:1},60,'支援・解除能力に注意。'],
 ['立花部長の抜き打ち査察',{d:2,g:3,k:2,t:1},60,'部長・立花登場！ トゲ耐性と攻撃強化を持つボスです。'],
 ['立ち退きません！',{y:8,g:4,h:2,d:2,k:2,t:1},60,'最終決戦！ 全6種類が3〜4隊列で侵入します。']
].map(([name,composition,bonus,warning],index)=>({number:index+1,name,composition,bonus,warning,groupGap:index>=14?5:index>=11?4:index>=9?3:2.5,groupSize:index>=14?5:index>=11?4:index>=9?3:2,interval:index>=12?1.3:index>=8?1.5:2}));
function waveQueue(stage){
  // These three introductions use authored waves; later chapters retain the original generator.
  if(stage.number===1)return [1,2.6,6.2,7.8].map(at=>({kind:'y',at}));
  if(stage.number===2)return [1,2.4,3.8,11.2,12.6,14].map(at=>({kind:'y',at}));
  if(stage.number===3)return ['y','y','g','y','y'].map((kind,i)=>({kind,at:[1,3,7.5,9.5,14][i]}));
  const order=Object.entries(stage.composition).flatMap(([kind,n])=>Array(n).fill(kind));const queue=[];let time=1;while(order.length){for(let i=0;i<stage.groupSize&&order.length;i++){const index=i%2===0?0:Math.floor(order.length/2);queue.push({kind:order.splice(index,1)[0],at:time});time+=stage.interval}time+=stage.groupGap}
  // Chapter 12 alone: scale every inter-spawn gap (including group breaks) by 1.2.
  if(stage.number===12)return queue.map(({kind,at})=>({kind,at:1+(at-1)*1.2}));
  return stage.number===14?queue.map(({kind,at})=>({kind,at:1+(at-1)*1.3})):queue}
const TOOL=[['inspect','👁 観察'],['dig','⛏ 掘削 -5'],['fill','🧱 埋戻 +5'],['room','🏠 部屋登録'],['unroom','↩ 部屋解除'],['pak','🍖 入居 -25'],['bibi','🐰 入居 -20'],['dos','🦍 入居 -40'],['move','📦 引っ越し'],['spike','📌 トゲ -15'],['noise','🔔 騒音 -15'],['remove','🗑 設備撤去']];
const GROUPS={dig:['dig','fill','bedrock_break'],home:['pak','bibi','dos','pika','mie','mayo','move','retire'],trap:['spike','noise','sticky','fake_sign','pitfall','lunchbox','haunted_tv','remove']};
const TOOL_ICONS={dig:'icon_dig.png',fill:'icon_fill.png',room:'icon_room.png',unroom:'icon_room.png',pak:'icon_resident.png',bibi:'icon_resident.png',dos:'icon_resident.png',move:'icon_resident.png',spike:'icon_spike.png',noise:'icon_noise.png'};
const CHAR_SPRITES={pak:'assets/characters/pakuzo.png',bibi:'assets/characters/bibirine.png',dos:'assets/characters/dosunga.png',pika:'assets/characters/pikapikari.png',mie:'assets/characters/mieppa.png',mayo:'assets/characters/mayoimo.png',y:'assets/enemies/enemy_yoshida.png',g:'assets/enemies/enemy_gen.png',h:'assets/enemies/enemy_hakari.png',d:'assets/enemies/enemy_gonda.png',k:'assets/enemies/enemy_hanko.png',t:'assets/enemies/enemy_tachibana.png'};
const ROOM_ART={pak:'assets/rooms/room_pakuzo_empty_v3.webp',bibi:'assets/rooms/room_bibirinu_empty_v2.webp',dos:'assets/rooms/room_dosunga_empty.webp',pika:'assets/rooms/room_pikapikari.webp',mie:'assets/rooms/room_mieppa.webp',mayo:'assets/rooms/room_mayoimo.webp'};
let activeTab='dig',showRoute=false,selectedResident=null,battleSnapshot=null,lastReport=null,comparisonPrevious=null,reportHistory=[];
const PANEL_META={dig:['岩盤を避けて入口と管理室をつなぎましょう！','掘削の種類'],home:['住人を選び、空き床に直接住まわせましょう！','住人の配置'],trap:['罠や設備を置いて立ち退き業者を迎え撃ちましょう！','罠と設備']};
const PANEL_LABELS={inspect:'観察',dig:'1マス掘る',fill:'埋め戻す',bedrock_break:'岩盤破壊 -150',route:'予想進路を見る',room:'部屋登録',unroom:'部屋解除',roominfo:'部屋情報を見る',pak:'パクゾー',bibi:'ビビリーヌ',dos:'ドスンガ',pika:'ピカピカリ',mie:'ミエッパ',mayo:'マヨイモ',move:'引っ越し',retire:'退去',spike:'トゲ罠',noise:'騒音装置',remove:'設備撤去'};
const PANEL_DESC={inspect:'マスや住人の状態を確認します。',dig:'管理費5で床に隣接する壁を掘ります。灰色の岩盤は掘れません。',fill:'何もない床を1マス埋めると管理費+5。通路を作り直せます。侵攻開始には入口と管理室の接続が必要です。',route:'通常業者の最短経路を半透明で表示します。',room:'空いた床の左上を選んで登録します。',unroom:'入居者のいない部屋を解除します。',roominfo:'選択した部屋の位置・広さ・入居者を確認します。',pak:'3×3／敵を追って噛みつき、満腹になると昼寝。',bibi:'3×3／敵を見つけると逃げながら警報。',dos:'5×4（20マス）／騒音や戦闘で目覚めて範囲攻撃。',pika:'3×4／破壊された設備に向かい6秒で修理（毎侵攻2回まで）。',mie:'4×4／起きている味方が近くにいると攻撃力9。',mayo:'4×2／規則的に巡回し、隣接敵を30％減速。',move:'入居中の部屋を選び、同じ広さの空き床へ引っ越します。',retire:'退去させる住人の部屋を選択。部屋は床に残り、支払った入居費用を全額返還します。',spike:'管理費15。踏んだ業者にダメージを与えます。',noise:'管理費15。大きな音でドスンガなどを刺激します。',remove:'設置済みの罠・設備を撤去します。構築フェーズ中は購入費用が全額戻ります。'};
const PANEL_IMAGES={dig:'assets/icons/icon_dig.png',fill:'assets/icons/icon_fill.png',bedrock_break:'assets/icons/icon_bedrock_break.png',room:'assets/icons/icon_room.png',unroom:'assets/icons/icon_room.png',pak:CHAR_SPRITES.pak,bibi:CHAR_SPRITES.bibi,dos:CHAR_SPRITES.dos,pika:CHAR_SPRITES.pika,mie:CHAR_SPRITES.mie,mayo:CHAR_SPRITES.mayo,move:'assets/icons/icon_moving.png',retire:'assets/icons/icon_move_out.png',spike:'assets/icons/icon_spike.png',noise:'assets/icons/icon_noise.png',remove:'assets/icons/icon_remove_equipment.png'};
PANEL_DESC.bedrock_break='管理費150を消費して、固定岩盤を1マス破壊します。';
const PANEL_EMOJI={route:'🗺️',move:'📦',retire:'🚪',remove:'🗑️'};
for(const [kind,item] of Object.entries(EQUIPMENT)){PANEL_LABELS[kind]=item.name;PANEL_DESC[kind]=`${item.desc} 管理費${item.cost}、上限${Number.isFinite(item.limit)?item.limit+'個':'なし'}。`;PANEL_IMAGES[kind]=`assets/traps/${item.image}`}
function renderTools(){
  document.querySelector('.controls').dataset.panelTab=activeTab;
  $('tools').innerHTML=GROUPS[activeTab].map(key=>{const item=TYPES[key]||EQUIPMENT[key],locked=key==='bedrock_break'?S.wave<5:!!(item&&S.wave+1<item.unlock),placed=TYPES[key]&&residentCount(key)>=TYPES[key].limit,capped=EQUIPMENT[key]&&equipCount(key)>=EQUIPMENT[key].limit,on=mode===key,price=key==='dig'?5:key==='fill'?-5:key==='bedrock_break'?150:item?.cost,dimensions=TYPES[key]?.size.join('×'),label=key==='bedrock_break'?PANEL_LABELS[key]:PANEL_LABELS[key]+(dimensions?` ${dimensions}マス`:'')+(price!=null?`（管理費${price<0?'+5':price}）`:'')+(EQUIPMENT[key]?` 上限${Number.isFinite(item.limit)?item.limit:'なし'}／${equipCount(key)}個`:'')+(locked?` 第${key==='bedrock_break'?6:item.unlock}話で解放`:'')+(placed?' 配置済み':'')+(capped?' 上限到達':'');return `<button data-mode="${key}" type="button" aria-label="${label}" title="${label}${item?`／${item.desc}`:''}" aria-pressed="${on}" ${locked?'disabled data-coming-soon="true"':''} class="icon-only ${locked?'coming-soon locked-resident':''} ${placed?'resident-placed':''} ${on?'active':''}">${PANEL_IMAGES[key]?`<img src="${PANEL_IMAGES[key]}" alt="" onerror="this.style.display='none'">`:`<span class="tool-emoji" aria-hidden="true">${PANEL_EMOJI[key]||'🔎'}</span>`}${locked?`<span class="lock-stage">第${key==='bedrock_break'?6:item.unlock}話</span>`:''}${placed?'<span class="placed-label">配置済み</span>':''}${capped?'<span class="placed-label">上限</span>':''}</button>`}).join('');
  document.querySelectorAll('#tabs button').forEach(b=>{let active=b.dataset.tab===activeTab;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});
  $('panelIntro').textContent=PANEL_META[activeTab][0];$('panelHeading').textContent=PANEL_META[activeTab][1];
  $('routeToggle').textContent=`予想進路 ${showRoute?'ON':'OFF'}`;$('routeToggle').setAttribute('aria-pressed',String(showRoute));
  updatePanelDescription();
}
function updatePanelDescription(){
  const movingUnit=S.phase==='build'&&S.moveSource!=null?S.units.find(u=>u.id===S.moveSource):null;
  const movingEq=S.phase==='build'&&equipMoveSource!=null?S.equip[equipMoveSource]:null;
  if(movingUnit){
    const k=TYPES[movingUnit.kind],sz=k.size.join('×'),old=S.rooms.find(r=>r.id===movingUnit.room);
    $('selectedToolTitle').textContent=`移動中：${k.name} ${sz}（無料）`;
    const names={pak:'青=活動／黄=索敵／赤枠=隣接攻撃',bibi:'黄=警報検知5マス／緑=味方支援6マス／紫=予想経路との重なり',dos:'青=覚醒後の接近7マス／赤枠=範囲攻撃2マス',pika:'黄=修理対象6マス／緑=設備強化4マス',mie:'緑=味方条件3マス／赤枠=攻撃1マス',mayo:'青=巡回可能8マス／赤枠=胞子1マス'};
    $('toolhint').textContent=hoverPos!=null?`${placementCheck(hoverPos,movingUnit.kind,old?.id).reason}。${names[movingUnit.kind]}`:`移動先の${sz}空き床の左上をクリックして移動（同じ部屋または右クリック・Escで解除）。`;
    return;
  }
  if(movingEq){
    const item=EQUIPMENT[movingEq.kind];
    $('selectedToolTitle').textContent=`移動中：${item.name}（無料）`;
    $('toolhint').textContent=hoverPos!=null?`${equipmentPlacementCheck(hoverPos,movingEq.kind,equipMoveSource).reason}。`:`緑色の空き床をクリックして移動（同じマスまたは右クリック・Escで解除）。`;
    return;
  }
  let shown=GROUPS[activeTab].includes(mode)?mode:'inspect',price=shown==='dig'?5:shown==='fill'?-5:(TYPES[shown]||EQUIPMENT[shown])?.cost,sz=TYPES[shown]?.size.join('×');$('selectedToolTitle').textContent=shown==='bedrock_break'?'選択中：岩盤破壊':`選択中：${PANEL_LABELS[shown]}${sz?` ${sz}`:''}${price!=null?`（管理費${price<0?'+5':price}）`:''}`;const names={pak:'青=活動／黄=索敵／赤枠=隣接攻撃',bibi:'黄=警報検知5マス／緑=味方支援6マス／紫=予想経路との重なり',dos:'青=覚醒後の接近7マス／赤枠=範囲攻撃2マス',pika:'黄=修理対象6マス／緑=設備強化4マス',mie:'緑=味方条件3マス／赤枠=攻撃1マス',mayo:'青=巡回可能8マス／赤枠=胞子1マス'};let desc=(PANEL_DESC[shown]||'')+(TYPES[shown]?` ${names[shown]}。`:EQUIPMENT[shown]?` 緑=設置可・赤=不可・黄枠=候補。${shown==='fake_sign'?'分岐に設置し方向はクリック後選択。ハカリさん・立花には無効。':shown==='noise'?'青=音の到達範囲6マス。':shown==='haunted_tv'?'青=検知範囲2マス。':'踏んだときに発動します。'} 「予想進路」切替可。`:'');if(TYPES[shown]&&residentCount(shown)>=TYPES[shown].limit)desc=`${TYPES[shown].name}は配置済みです。同じ種類は${TYPES[shown].limit}人まで。退去後に再配置できます。`;else if(TYPES[shown]&&hoverPos!=null)desc=`${placementCheck(hoverPos,shown).reason}。${names[shown]}`;else if(EQUIPMENT[shown]&&hoverPos!=null)desc=`${equipmentPlacementCheck(hoverPos,shown).reason}。${desc}`;$('toolhint').textContent=desc;}
function showSelectionInfo(){
  if(activeTab==='home'&&TYPES[mode]){
    const k=TYPES[mode],u=S.units.find(u=>u.kind===mode),state=u?`<hr><b>現在の入居状況</b><br>配置済み／HP ${Math.ceil(u.hp)}/${k.hp}／状態：${u.act||'待機中'}${u.sleep>0?`／睡眠残り${fmt(u.sleep)}秒`:''}`:'<hr>現在は未配置です。';
    showModal(`${k.name}の詳細情報`,`<div class="analysis-scroll"><h3>${k.name}</h3><p>入居費用：管理費${k.cost}／解放：第${k.unlock}話／同時配置：${k.limit}人<br>部屋サイズ：横${k.size[0]}×縦${k.size[1]}マス<br>最大HP：${k.hp}／通常攻撃力：${k.atk}／攻撃間隔：${k.interval}秒<br>活動・索敵範囲：通路距離${k.range}マス／移動間隔：${k.move}秒</p><p><b>習性・特殊能力</b><br>${k.desc}</p><p>※壁越しには索敵できず、戦闘中は習性に従って行動します。</p>${state}</div>`,[['閉じる',hideModal]]);return;
  }
  const e=S.enemies.find(e=>e.hp>0&&e.pos===selected),route=e?`<p><b>${ENEMIES[e.kind].name}の移動特性</b>：${ENEMIES[e.kind].route}${e.guided?'（ハカリさんの案内中：最短経路を優先）':''}<br>特殊能力：${ENEMIES[e.kind].ability}</p>`:'';showModal('選択マス・住人情報',`<div class="analysis-scroll">${inspect()}${route}</div>`,[['閉じる',hideModal]])
}
function showRoomInfo(){let r=selected==null?null:roomAt(selected);let u=r&&S.units.find(a=>a.room===r.id);showModal('部屋情報',r?`<p>部屋 #${r.id}／位置 (${xy(r.cells[0])[0]+1}, ${xy(r.cells[0])[1]+1})／広さ ${r.cells.length}マス</p><p>${u?`入居中：${TYPES[u.kind].name}（HP ${Math.ceil(u.hp)}）`:'空室'}</p>`:'<p>マップから調べたい部屋を選択してください。</p>',[['閉じる',hideModal]])}
function chooseResidentForRoom(p){showModal('🏠 新しいお部屋ができました！','<p>誰を住まわせますか？ あとから入居させることもできます。</p>',[['🍖 パクゾー（25）',()=>placeNewResident('pak',p)],['🐰 ビビリーヌ（20）',()=>placeNewResident('bibi',p)],['🦍 ドスンガ（40）',()=>placeNewResident('dos',p)],['今は空室にする',()=>{hideModal();render()}]])}
function placeNewResident(kind,p){hideModal();activeTab='home';mode=kind;renderTools();doTile(p)}
function showRecords(){showModal('📊 戦闘記録',reportHistory.length?`<div class="record-list">${reportHistory.slice().reverse().map((r,i)=>`<button data-report-index="${reportHistory.length-1-i}" type="button" class="wide-control">第${r.wave+1}回・${r.won?'成功':'失敗'}／撃退${r.kills}人</button>`).join('')}</div>`:'<p>まだ戦闘記録はありません。</p>',[['閉じる',hideModal]]);$('modalBody').onclick=e=>{let b=e.target.closest('[data-report-index]');if(b)showAnalysis(reportHistory[Number(b.dataset.reportIndex)])}}
function sprite(kind,fallback){let src=CHAR_SPRITES[kind];return src?`<img src="${src}" alt="" draggable="false" onerror="this.replaceWith(document.createTextNode('${fallback}'))">`:fallback}
let S,mode='dig',selected=null,hoverPos=null,pendingSign=null,equipMoveSource=null,loop=null,acc=0,last=0,modalShown=false,checkpoint,dialogueUntil=0,dialogueText='';
const $=id=>document.getElementById(id),xy=p=>[p%W,Math.floor(p/W)],valid=(p)=>p>=0&&p<W*H;
const near=p=>{let [x,y]=xy(p);return [[x,y-1],[x+1,y],[x,y+1],[x-1,y]].filter(([a,b])=>a>=0&&a<W&&b>=0&&b<H).map(([a,b])=>b*W+a)};
function initial(){
  let tiles=Array(W*H).fill('wall');
  // Keep only small building pads and short gate approaches; the player digs the route.
  for(const [x,y] of [[3,2],[9,7],[14,2]])for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++)tiles[(y+dy)*W+x+dx]='floor';
  for(const [x,y] of [[2,5],[3,5],[16,6],[17,6]])tiles[y*W+x]='floor';
  // Permanent rock forces a choice of winding approaches, but does not seal the map.
  for(const [x,y] of [[7,2],[7,3],[7,4],[8,4],[8,5],[12,1],[12,2],[12,3],[13,4],[13,5],[14,7],[14,8],[9,1],[10,1],[10,10],[11,10]])tiles[y*W+x]='bedrock';
  for(let y=5;y<7;y++){for(let x=0;x<2;x++)tiles[y*W+x]='entry';for(let x=W-2;x<W;x++)tiles[y*W+x]='office'}
  return {tiles,rooms:[],units:[],equip:{},money:150,wave:0,phase:'build',progress:0,queue:[],enemies:[],time:0,spawnAt:0,spawned:0,kills:0,earned:0,fallen:new Set(),alarm:0,events:[],nextId:1,paused:false,speed:1,signals:[],fx:[],result:'',rewardedStages:[],totalKills:0,totalDefenses:0};
}
const clone=v=>structuredClone(v);

// Autosave is opt-in after title selection; merely opening the game never writes progress.
let sessionActive=false,restoringSession=false,lastAutosaveAt=0,lastSaveGate='',lastSaveBody='',saveFailed=false;
const sessionStorageAPI=()=>typeof localStorage==='undefined'?null:localStorage;
function storySession(){return typeof StoryUI!=='undefined'?StoryUI.snapshot?.()||null:null}
function captureSession(){return {version:1,state:S,checkpoint,battleSnapshot,lastReport,comparisonPrevious,reportHistory,mode,activeTab,showRoute,selected,selectedResident,pendingSign,acc,presentation:storySession()}}
function autosave(force=false){
 if(!sessionActive||restoringSession||typeof WakeariAutosave==='undefined')return false;
 const presentation=storySession(),gate=[S.phase,S.wave,S.paused,S.speed,presentation?.kind,presentation?.index].join(':');
 const now=Date.now();if(!force&&S.phase==='battle'&&gate===lastSaveGate&&now-lastAutosaveAt<1000)return true;
 const body=WakeariAutosave.encode(captureSession());if(body===lastSaveBody&&!saveFailed)return true;
 const ok=WakeariAutosave.write(sessionStorageAPI(),{...captureSession(),savedAt:new Date().toISOString()});
 saveFailed=!ok;if(ok){lastSaveBody=body;lastAutosaveAt=now;lastSaveGate=gate}
 const status=$('autosaveStatus');if(status){status.textContent=ok?'自動保存済み':'自動保存できません。空き容量やブラウザの設定をご確認ください';status.classList.toggle('save-error',!ok)}
 return ok;
}
function showGameTitle(){
 autosave(true);sessionActive=false;bgm('title');
 if(typeof StoryUI!=='undefined')StoryUI.close();
 const store=sessionStorageAPI(),saved=typeof WakeariAutosave!=='undefined'?WakeariAutosave.read(store):null;
 showModal('立ち退きません！',`<div class="wake-title"><p class="wake-title-sub">～地下のわけあり荘～</p><p>ここは、みんなの帰る場所。<br>今日も地下の暮らしを守ろう。</p></div>`,[['はじめから',requestNewGame],['つづきから',continueGame]]);
 $('modal').classList.add('wake-title-screen');
 const buttons=$('modalActions').querySelectorAll('button');if(buttons[1])buttons[1].disabled=!saved;
 const shell=document.querySelector?.('.app-shell');if(shell){shell.inert=true;shell.setAttribute('aria-hidden','true')}
 syncGuide();
 buttons[0]?.focus();
}
function requestNewGame(){
 if(typeof WakeariAutosave!=='undefined'&&WakeariAutosave.hasStored(sessionStorageAPI())){
  showModal('はじめから始めますか？','<p>現在のゲーム進行の自動保存を、新しい進行で上書きします。</p><p>「物語を振り返る」の解放記録は残ります。</p>',[['上書きしてはじめる',beginNewGame],['やめる',showGameTitle]]);
  return;
 }
 beginNewGame();
}
function beginNewGame(){
 restoringSession=true;S=initial();checkpoint=clone(S);battleSnapshot=null;lastReport=null;comparisonPrevious=null;reportHistory=[];
 mode='dig';activeTab='dig';showRoute=false;selected=null;selectedResident=null;pendingSign=null;equipMoveSource=null;acc=0;last=0;lastSaveBody='';lastSaveGate='';
 hideModal();sessionActive=true;restoringSession=false;renderTools();render();autosave(true);bgm('build');
 if(typeof StoryUI!=='undefined'){StoryUI.showChapter(0,()=>{syncGuide();maybeOpenFirstGuide()});syncGuide()}else{showTutorial();maybeOpenFirstGuide()}
}
function continueGame(){
 const data=typeof WakeariAutosave!=='undefined'?WakeariAutosave.read(sessionStorageAPI()):null;
 if(!data){showGameTitle();return false}
 restoringSession=true;S=data.state;checkpoint=data.checkpoint||clone(S);battleSnapshot=data.battleSnapshot||null;
 lastReport=data.lastReport||null;comparisonPrevious=data.comparisonPrevious||null;reportHistory=Array.isArray(data.reportHistory)?data.reportHistory:[];
 mode=data.mode||'dig';activeTab=['dig','home','trap'].includes(data.activeTab)?data.activeTab:'dig';showRoute=!!data.showRoute;
 selected=data.selected??null;selectedResident=data.selectedResident??null;pendingSign=data.pendingSign||null;equipMoveSource=null;acc=Number.isFinite(data.acc)?Math.max(0,Math.min(.1,data.acc)):0;last=0;
 hideModal();sessionActive=true;renderTools();render();
 bgm(S.phase==='battle'?'battle':S.phase==='build'?'build':'none');if(S.phase==='battle')bgmPause(!!S.paused);
 if(data.presentation&&typeof StoryUI!=='undefined'){StoryUI.restore(data.presentation,showGameTitle,()=>{syncGuide();maybeOpenFirstGuide()});syncGuide()}
 else if(S.phase==='result')showResult();
 else if(S.wave===0&&S.phase==='build')maybeOpenFirstGuide();
 restoringSession=false;lastSaveBody='';autosave(true);return true;
}

function message(s){$('toast').textContent=s;S.events.unshift(s);S.events=S.events.slice(0,28);$('log').innerHTML=S.events.map(v=>`<div>${escapeHtml(v)}</div>`).join('');const line=eventDialogue(s);if(line)moguruSay(line)}
function eventDialogue(s){if(/掘削済み|掘削できません|隣接する壁だけ/.test(s))return 'ここは掘れないみたいです……';if(s.includes('新しい部屋を登録'))return 'これで新しい部屋ができました！';if(s.includes('が入居しました'))return 'どうぞ、よろしくお願いします！';if(s.includes('満腹…Zzz'))return 'えっ、こんなときに寝るんですか！？';if(s.includes('ひえー！'))return 'ひゃっ！ また誰か来たんですか！？';if(s.includes('うるさーい！'))return 'お、起きたー！！';return null}
const BASE_DIALOGUE='今日から僕が大家さん……大丈夫かなぁ';
function fitMoguruSpeech(line){
  // Presentation-only: keep speech to two balanced lines without blank rows.
  if(!line.style||typeof line.style.setProperty!=='function')return;
  for(let size=18;size>=13;size--){
    line.style.setProperty('font-size',`${size}px`,'important');
    if(!Number.isFinite(line.scrollHeight)||line.scrollHeight<=size*1.25*2+2)break;
  }
}
function moguruSay(s){let line=$('moguruSpeech');if(!line)return;if(dialogueText!==s){line.textContent=s;dialogueText=s;fitMoguruSpeech(line)}dialogueUntil=Date.now()+4600}
function refreshDialogue(){const fallback=STAGE_DATA[S.wave]?.warning||BASE_DIALOGUE;if(S.phase==='result'||Date.now()<dialogueUntil||dialogueText===fallback)return;let line=$('moguruSpeech');if(line)line.textContent=fallback;dialogueText=fallback}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function initStats(){
  S.stats={residents:{},equipment:{},enemies:{},serial:Object.fromEntries(Object.keys(ENEMIES).map(k=>[k,0])),firstArrival:null};
  for(const u of S.units)S.stats.residents[u.id]={id:u.id,kind:u.kind,name:TYPES[u.kind].name,room:u.room,dealt:0,normalDamage:0,specialDamage:0,poisonDamage:0,poisonKills:0,poisonApplications:0,screams:0,screamHits:0,screamDamage:0,enhancedDamage:0,lureAttempts:0,lureSuccess:0,lureFailures:0,lureKinds:{},lureExtraSteps:0,lureDamage:0,lureAttacks:0,lureCombos:0,taken:0,kills:0,attacks:0,fallen:false,naps:0,alarms:0,alarmTargets:0,alarmBonus:0,alarmActiveSeconds:0,alarmBlocked:{cooldown:0,outside:0},wakes:0,areaHits:0,repairs:0,repairIds:[],repairInterrupts:0,enhances:0,enhancedTriggers:0,showoffs:0,showoffDamage:0,combos:0,comboDamage:0,spores:0,sporeTiles:0,sporeHits:0,slowedIds:[],patrolSteps:0,naturalHeals:0,naturalHealedHp:0,restSeconds:0,restStops:0};
  for(const [p,e] of Object.entries(S.equip))S.stats.equipment[p]={pos:Number(p),kind:e.kind,uses:0,hits:0,affectedIds:[],dealt:0,spikeNormalDamage:0,spikeGondaBonus:0,kills:0,specialTriggers:0,disarms:0,awakened:0,slowedIds:[],redirects:0,extraSteps:0,stoppedTime:0,pushedIds:[],heals:0,healedIds:[],healedHp:0,enhancedHeals:0,destroyed:0,repaired:0,depleted:false};
}
function residentStat(u){return S.stats?.residents[u?.id]}
function enemyStat(e){return S.stats?.enemies[e?.id]}
function equipStat(p){return S.stats?.equipment[p]}
function recordDeviceImpact(p,target){const st=equipStat(p);if(!st)return;st.hits++;if(target&&!st.affectedIds.includes(target.id))st.affectedIds.push(target.id)}
function markArrival(e){let a=enemyStat(e);if(a&&!a.reachedAt&&a.reachedAt!==0){a.reachedAt=S.time;if(!S.stats.firstArrival){S.stats.firstArrival={name:a.name,time:S.time};sfx('office_alert')}}}
function makeReport(won){
  const s=S.stats||{residents:{},equipment:{},enemies:{},firstArrival:null};
  const residents=Object.values(s.residents).map(v=>({...v})),equipment=Object.values(s.equipment).map(v=>({...v})),enemies=Object.values(s.enemies).map(v=>({...v}));
  return {wave:S.wave,won,kills:S.kills,spawned:S.spawned,time:S.time,progress:S.progress,earned:S.earned,bonus:S.bonusEarned||0,
    steps:enemies.reduce((n,e)=>n+e.steps,0),firstArrival:s.firstArrival?{...s.firstArrival}:null,
    residentDamage:residents.reduce((n,r)=>n+r.dealt,0),trapDamage:equipment.reduce((n,e)=>n+e.dealt,0),residents,equipment,enemies};
}
function compactComparison(r){return r?{wave:r.wave,won:r.won,kills:r.kills,time:r.time,progress:r.progress,residentDamage:r.residentDamage,trapDamage:r.trapDamage,firstArrival:r.firstArrival?{...r.firstArrival}:null}:null}
const fmt=n=>Number(n).toFixed(1).replace(/\.0$/,'');
function comparisonHtml(a,b){if(!b||a.wave!==b.wave)return '';
  const rows=[['勝敗',a.won?'成功':'失敗',b.won?'成功':'失敗',null],['撃退数',a.kills,b.kills,a.kills-b.kills],['戦闘時間（秒）',fmt(a.time),fmt(b.time),a.time-b.time],['管理室ゲージ（%）',fmt(a.progress),fmt(b.progress),a.progress-b.progress],['住人与ダメージ',a.residentDamage,b.residentDamage,a.residentDamage-b.residentDamage],['罠与ダメージ',a.trapDamage,b.trapDamage,a.trapDamage-b.trapDamage],['最初の到達（秒）',a.firstArrival?fmt(a.firstArrival.time):'未到達',b.firstArrival?fmt(b.firstArrival.time):'未到達',a.firstArrival&&b.firstArrival?a.firstArrival.time-b.firstArrival.time:null]];
  return `<h3>前回の同じ侵攻との比較</h3><table class="report-table"><tr><th>項目</th><th>今回</th><th>前回</th><th>差分</th></tr>${rows.map(([n,v,p,d])=>`<tr><td>${n}</td><td>${v}</td><td>${p}</td><td>${d===null?'—':`${d>=0?'+':'−'}${fmt(Math.abs(d))}`}</td></tr>`).join('')}</table><p class="micro-note">差分は今回−前回です。増減が必ずしも改善を意味するわけではありません。</p>`;
}
function analysisHtml(r){if(!r)return '<p>まだ戦闘記録はありません。</p>';
  const groups=Object.values(r.enemies.reduce((acc,e)=>{const g=acc[e.kind]??={kind:e.kind,name:ENEMIES[e.kind].name,count:0,kills:0,taken:0,disarms:0,destroyed:0,buffs:0,reward:0,arrived:0,work:0};g.count++;g.kills+=Number(e.defeated);g.taken+=e.taken;g.disarms+=e.disarms;g.destroyed+=e.destroyed||0;g.buffs+=e.buffs||0;g.reward+=e.reward||0;g.arrived+=Number(e.reachedAt!=null);g.work+=e.workTime;return acc},{}));
  const summary=`<h3>敵の種類別集計</h3><table class="report-table"><tr><th>種類</th><th>出現/撃退</th><th>被ダメ</th><th>解除/破壊</th><th>支援</th><th>到達/作業</th><th>報酬</th></tr>${groups.map(g=>`<tr><td>${g.name}</td><td>${g.count}/${g.kills}</td><td>${g.taken}</td><td>${g.disarms}/${g.destroyed}</td><td>${g.buffs}</td><td>${g.arrived}/${fmt(g.work)}秒</td><td>${g.reward}</td></tr>`).join('')}</table>`;
  const rs=r.residents.map(u=>`<tr><td>${u.name} #${u.id}</td><td>${fmt(u.dealt)}<small>通常${fmt(u.normalDamage||0)}／特殊${fmt(u.specialDamage||0)}／連携${fmt(u.comboDamage||0)}／毒${fmt(u.poisonDamage||0)}</small></td><td>${u.taken}</td><td>${u.kills}</td><td>${u.attacks}</td><td>${u.fallen?'戦闘不能':'生存'}</td><td>${u.kind==='pak'?`昼寝${u.naps}`:u.kind==='bibi'?`警報${u.alarms}回／強化対象${u.alarmTargets}人／悲鳴${u.screams}回・命中${u.screamHits}・${fmt(u.screamDamage)}ダメ／支援追加${fmt(u.alarmBonus)}`:u.kind==='dos'?`覚醒${u.wakes}／範囲命中${u.areaHits}`:u.kind==='pika'?`修理${u.repairs}件／中断${u.repairInterrupts}／設備強化${u.enhances}回／強化発動${u.enhancedTriggers}回／追加${fmt(u.enhancedDamage)}ダメ`:u.kind==='mie'?`見栄${u.showoffs}回／連携${u.combos}回・${u.comboDamage}ダメ／誘導${u.lureAttempts}回・成功${u.lureSuccess}・失敗${u.lureFailures}／対象${Object.entries(u.lureKinds||{}).map(([k,n])=>`${ENEMIES[k]?.name||k}${n}`).join('、')||'なし'}／遠回り${u.lureExtraSteps}マス／誘導${fmt(u.lureDamage)}ダメ／誘導中攻撃${u.lureAttacks}回・連携${u.lureCombos}回`:`胞子設置${u.sporeTiles}マス／命中${u.sporeHits}回／毒付与${u.poisonApplications}回・${fmt(u.poisonDamage)}ダメ・撃退${u.poisonKills}／減速${u.slowedIds.length}人`}</td></tr>`).join('');
  const es=r.equipment.map(e=>`<tr><td>${EQUIPMENT[e.kind]?.name||e.kind} (${xy(e.pos)[0]+1},${xy(e.pos)[1]+1})</td><td>${e.uses}</td><td>${e.hits||0}</td><td>${e.affectedIds?.length||0}</td><td>${fmt(e.dealt)}<small>撃退${e.kills||0}</small></td><td>${e.disarms}</td><td>特殊効果${e.specialTriggers||0}回／${e.kind==='noise'?`覚醒${e.awakened}`:e.kind==='sticky'?`減速${e.slowedIds?.length||0}人`:e.kind==='fake_sign'?`誘導${e.redirects}回／追加${e.extraSteps}歩`:e.kind==='pitfall'?`足止め${fmt(e.stoppedTime)}秒`:e.kind==='haunted_tv'?`後退${e.pushedIds?.length||0}人`:'—'}</td></tr>`).join('');
  const ws=r.enemies.map(e=>`<tr><td>${e.name}</td><td>${e.taken}</td><td>${e.defeated?'撃退':e.reachedAt!==null?'管理室到達':'侵攻中断'}</td><td>${fmt(e.workTime)}秒</td><td>${e.disarms}/${e.destroyed||0}</td><td>${e.buffs||0}</td><td>+${e.reward||0}</td></tr>`).join('');
  const bibi=r.residents.filter(u=>u.kind==='bibi').map(u=>`警報${u.alarms}回・対象${u.alarmTargets}人・支援実時間${fmt(u.alarmActiveSeconds||0)}人秒・追加${fmt(u.alarmBonus)}ダメ・不発理由（再発動待ち${u.alarmBlocked?.cooldown||0}回／範囲外${u.alarmBlocked?.outside||0}回）`).join('／')||'配置なし';
  return `<div class="analysis-scroll"><h3>第${r.wave+1}回：${r.won?'防衛成功':'防衛失敗'}</h3><p>侵入 ${r.spawned}人／撃退 ${r.kills}人／戦闘 ${fmt(r.time)}秒<br>最終作業ゲージ ${fmt(r.progress)}%／獲得管理費 ${r.earned}（防衛報酬 ${r.bonus}）<br>最初の管理室到達：${r.firstArrival?`${r.firstArrival.name}・${fmt(r.firstArrival.time)}秒`:'なし'}</p><p>ビビリーヌ分析：${bibi}<br>設備未発動：${r.equipment.filter(e=>e.uses===0).length}個</p>${comparisonHtml(r,r.previous)}${summary}<details><summary>個体別詳細（${r.enemies.length}体）</summary><h3>住人別</h3><table class="report-table"><tr><th>住人</th><th>与</th><th>被</th><th>撃退</th><th>攻撃</th><th>状態</th><th>習性</th></tr>${rs||'<tr><td colspan="7">住人なし</td></tr>'}</table><h3>設備別</h3><table class="report-table"><tr><th>設備</th><th>発動</th><th>命中</th><th>影響人数</th><th>与</th><th>解除</th><th>効果</th></tr>${es||'<tr><td colspan="7">設備なし</td></tr>'}</table><h3>業者別</h3><table class="report-table"><tr><th>業者</th><th>被</th><th>状態</th><th>作業</th><th>解除/破壊</th><th>支援</th><th>報酬</th></tr>${ws||'<tr><td colspan="7">出現なし</td></tr>'}</table></details></div>`;
}
function lunchboxAnalysisHtml(r){const items=r.equipment.filter(e=>e.kind==='lunchbox');const total=key=>items.reduce((sum,e)=>sum+(e[key]||0),0);const people=new Set(items.flatMap(e=>e.healedIds||[]));return `<div class="analysis-scroll"><h3>大家さんの差し入れ箱</h3><p>設置${items.length}個／発動${total('heals')}回／回復した住人${people.size}人／回復HP合計${fmt(total('healedHp'))}<br>強化中の回復${total('enhancedHeals')}回／破壊${total('destroyed')}回／修理${total('repaired')}回／使い切り${items.filter(e=>e.depleted).length}個</p></div>`}
function spikeAnalysisHtml(r){const items=r.equipment.filter(e=>e.kind==='spike'),sum=key=>items.reduce((n,e)=>n+(e[key]||0),0);return `<div class="analysis-scroll"><h3>トゲ罠の内訳</h3><p>通常ダメージ ${fmt(sum('spikeNormalDamage'))}／権田への追加ダメージ ${fmt(sum('spikeGondaBonus'))}／合計 ${fmt(sum('dealt'))}<br>発動 ${sum('uses')}回／解除 ${sum('disarms')}回／破壊 ${sum('destroyed')}回</p></div>`}
function newAbilityAnalysisHtml(r){const gen=r.enemies.filter(e=>e.kind==='g'),gonda=r.enemies.filter(e=>e.kind==='d'),sum=(items,key)=>items.reduce((n,v)=>n+(v[key]||0),0);return `<div class="analysis-scroll"><h3>ゲンの罠回避</h3><p>見抜いた罠 ${sum(gen,'seenTraps')}個／安全な迂回 ${sum(gen,'detours')}回／効果を受けず通過 ${sum(gen,'immunePasses')}回／追加移動距離 ${sum(gen,'detourExtra')}マス</p><h3>権田のトゲ罠</h3><p>踏んだ数 ${sum(gonda,'gondaSpikeSteps')}／通常被ダメージ ${fmt(sum(gonda,'gondaSpikeNormal'))}／特効被ダメージ ${fmt(sum(gonda,'gondaSpikeBonus'))}／踏んだ後の破壊 ${sum(gonda,'gondaSpikeBreaks')}回</p><h3>住人の自然回復</h3><table class="report-table"><tr><th>住人</th><th>回復HP/回数</th><th>休息時間</th><th>中断</th></tr>${r.residents.map(u=>`<tr><td>${u.name}</td><td>${fmt(u.naturalHealedHp||0)} / ${u.naturalHeals||0}</td><td>${fmt(u.restSeconds||0)}秒</td><td>${u.restStops||0}回</td></tr>`).join('')}</table></div>`}
function showAnalysis(r){if(!r)return;showModal('📊 戦闘分析',analysisHtml(r)+lunchboxAnalysisHtml(r)+spikeAnalysisHtml(r)+newAbilityAnalysisHtml(r),[['閉じる',()=>{hideModal();if(S.phase==='result')showResult()}]])}
const walkable=t=>t==='floor'||t==='entry'||t==='office';
function bfs(from,to,tiles=S.tiles){if(from===to)return [from];let q=[from],seen=new Set(q),prev=new Map;for(let i=0;i<q.length;i++){let p=q[i];for(let n of near(p)){if(seen.has(n)||!walkable(tiles[n]))continue;seen.add(n);prev.set(n,p);if(n===to){let path=[n];while(path[0]!==from)path.unshift(prev.get(path[0]));return path}q.push(n)}}return null}
function dist(a,b){let p=bfs(a,b);return p?p.length-1:Infinity}
function reachableWithin(origin,limit){let seen=new Set([origin]),q=[[origin,0]];for(let i=0;i<q.length;i++){let [p,d]=q[i];if(d>=limit)continue;for(let n of near(p))if(walkable(S.tiles[n])&&!seen.has(n)){seen.add(n);q.push([n,d+1])}}return seen}
function home(u){return S.rooms.find(r=>r.id===u.room)?.cells[0]??u.pos}
function center(r){return r.cells[0]}
function roomAt(p){return S.rooms.find(r=>r.cells.includes(p))}
function mieEntrance(cells){if(!cells?.length)return null;const footprint=new Set(cells),options=new Set;for(const cell of cells)for(const n of near(cell))if(!footprint.has(n)&&walkable(S.tiles[n])&&dist(ENTRY,n)<Infinity)options.add(n);return [...options].sort((a,b)=>dist(ENTRY,a)-dist(ENTRY,b)||a-b)[0]??null}
function mieRoomDistance(enemyPos,cells){return Math.min(...cells.map(p=>dist(enemyPos,p)))}
function mieLureExtra(lure,pos){const base=dist(lure.start,OFFICE),remaining=dist(pos,OFFICE);return Math.max(0,lure.steps-(Number.isFinite(base)&&Number.isFinite(remaining)?Math.max(0,base-remaining):0))}
function cancelMieLure(e){const lure=e.lure;if(!lure)return;const owner=S.units.find(u=>u.id===lure.owner),stat=residentStat(owner);if(stat){stat.lureFailures++;stat.lureExtraSteps+=mieLureExtra(lure,e.pos)}if(owner?.lureTargetId===e.id)owner.lureTargetId=null;e.lure=null}
function completeMieLure(e){const lure=e.lure;if(!lure||e.hp<=0||e.pos!==lure.door)return;const owner=S.units.find(u=>u.id===lure.owner);if(!owner||owner.hp<=0){cancelMieLure(e);return}const stat=residentStat(owner);if(stat){stat.lureSuccess++;stat.lureExtraSteps+=mieLureExtra(lure,e.pos)}e.lure=null;owner.lureTargetId=null;owner.lureFlashUntil=S.time+1;owner.act='誘導成功';const before=e.hp;damage(e,10,'resident_special',owner);if(stat)stat.lureDamage+=Math.min(before,10);sfx('lure_success');message(`ミエッパが自慢の部屋へ${ENEMIES[e.kind].name}を誘い込んだ！`)}
function beginMieLure(u){if(u.hp<=0||u.lureTargetId!=null||(u.lureReady||0)>S.time)return;const room=S.rooms.find(r=>r.id===u.room),door=mieEntrance(room?.cells);if(door==null)return;const choices=S.enemies.filter(e=>e.hp>0&&['y','g','d','k'].includes(e.kind)&&!e.lure&&!guideActive(e)&&e.pos!==door&&mieRoomDistance(e.pos,room.cells)<=4&&bfs(e.pos,door)).sort((a,b)=>mieRoomDistance(a.pos,room.cells)-mieRoomDistance(b.pos,room.cells)||a.id-b.id);const e=choices[0];if(!e)return;u.lureReady=S.time+12;u.lureTargetId=e.id;e.lure={owner:u.id,door,start:e.pos,until:S.time+5,steps:0};const st=residentStat(u);if(st){st.lureAttempts++;st.lureKinds[e.kind]=(st.lureKinds[e.kind]||0)+1}u.act='敵を誘導中';message(`ミエッパ「自慢の部屋を見ていって！」 ${ENEMIES[e.kind].name}を誘導中`)}
function updateMieLures(){for(const e of S.enemies){if(!e.lure)continue;const owner=S.units.find(u=>u.id===e.lure.owner);if(e.hp<=0||!owner||owner.hp<=0||S.time>e.lure.until+1e-8||guideActive(e)||!bfs(e.pos,e.lure.door))cancelMieLure(e)}}
function spend(n){if(S.money<n){sfx('ui_error');message(`管理費が足りません（必要：${n}）`);moguruSay('あれっ、お金が足りない……');return false}S.money-=n;return true}
function breakBedrock(p){
  if(S.phase!=='build'){sfx('ui_error');message('構築フェーズでのみ岩盤を破壊できます');return false}
  if(S.wave<5){sfx('ui_error');message('岩盤破壊は第6話で解放されます');return false}
  if(S.tiles[p]!=='bedrock'){sfx('ui_error');message('固定岩盤を選択してください');return false}
  if(p===ENTRY||p===OFFICE||roomAt(p)||S.equip[p]){sfx('ui_error');message('保護されたマスは破壊できません');return false}
  if(!spend(150))return false;
  S.tiles[p]='floor';sfx('bedrock_break');message('固定岩盤を破壊しました！ 管理費-150');
  return true;
}
function freeRoom(r){return !S.units.some(u=>u.room===r.id)}
function residentCount(kind,exceptRoomId=null){return S.units.filter(u=>u.kind===kind&&u.room!==exceptRoomId).length}
function equipCount(kind){return Object.values(S.equip).filter(e=>e.kind===kind).length}
function equipmentPlacementCheck(p,kind,movingFrom=null){const item=EQUIPMENT[kind];if(!item)return {ok:false,reason:'設備を選択してください'};if(S.phase!=='build')return {ok:false,reason:'構築フェーズで設置してください'};if(S.wave+1<item.unlock)return {ok:false,reason:`第${item.unlock}話で解放されます`};if(p===ENTRY||p===OFFICE)return {ok:false,reason:'入口・管理室には設置できません'};if(S.equip[p]&&p!==movingFrom)return {ok:false,reason:'すでに設備が設置されています'};if(S.tiles[p]!=='floor'||(kind!=='lunchbox'&&roomAt(p)))return {ok:false,reason:kind==='lunchbox'?'通常の床か住人の部屋の空き床を選択してください':'通常の空き床に設置してください'};if(kind==='lunchbox'&&S.units.some(u=>u.pos===p))return {ok:false,reason:'住人がいるマスには設置できません'};if(movingFrom==null&&equipCount(kind)>=item.limit)return {ok:false,reason:kind==='fake_sign'?'偽の案内看板は最大2個までです':`${item.name}は上限${item.limit}個です`};if(kind==='fake_sign'&&near(p).filter(n=>walkable(S.tiles[n])).length<3)return {ok:false,reason:'ここは通路の分岐ではありません'};if(movingFrom==null&&S.money<item.cost)return {ok:false,reason:`管理費が足りません（必要：${item.cost}）`};return {ok:true,reason:movingFrom!=null?`${item.name}をここへ移動（無料）`:`${item.name}／管理費${item.cost}`}}
function effectFootprint(p,kind){if(!walkable(S.tiles[p]))return new Set;const radius=kind==='noise'?6:kind==='lunchbox'?3:kind==='haunted_tv'?2:kind==='fake_sign'?0:0;return reachableWithin(p,radius)}
function miePreviewFootprint(cells){const door=mieEntrance(cells);if(door==null)return {door:null,range:new Set};const reachable=new Set;for(const cell of cells)if(walkable(S.tiles[cell]))for(const p of reachableWithin(cell,4))reachable.add(p);return {door,range:new Set([...reachable].filter(p=>dist(p,door)<Infinity))}}
function residentFootprints(p,kind){if(!walkable(S.tiles[p]))return {activity:new Set,search:new Set,attack:new Set,support:new Set,lure:new Set,lureDoor:null};const k=TYPES[kind],activityRadius=kind==='pak'?6:kind==='dos'?7:k.range,searchRadius=kind==='pak'?6:k.range,attackRadius=kind==='dos'?2:kind==='bibi'?0:1,supportRadius=kind==='bibi'?6:kind==='pika'?4:kind==='mie'?3:0,lure=kind==='mie'?miePreviewFootprint(roomCells(p,kind)||[]):{range:new Set,door:null};return {activity:reachableWithin(p,activityRadius),search:reachableWithin(p,searchRadius),attack:reachableWithin(p,attackRadius),support:reachableWithin(p,supportRadius),lure:lure.range,lureDoor:lure.door}}
let forecastCache={signature:null,result:null};
function forecastRoutes(){const signature=S.tiles.join(',');if(forecastCache.signature===signature)return forecastCache.result;const visits=new Map,choices=new Map,routes={};for(const kind of Object.keys(ENEMIES)){let pos=ENTRY,heading=1,nav={},trace=[pos],seen=new Set;for(let steps=0;steps<W*H*8&&pos!==OFFICE;steps++){const move=MazeAI.nextStep({from:pos,goal:OFFICE,kind,heading,nav,tiles:S.tiles,width:W,height:H,guided:false,leader:null});if(move.pos===pos)break;const branch=choices.get(pos)||new Set;branch.add(move.pos);choices.set(pos,branch);pos=move.pos;heading=move.heading;trace.push(pos);if(pos===OFFICE)break}routes[kind]=trace;for(const p of new Set(trace))visits.set(p,(visits.get(p)||0)+1)}forecastCache={signature,result:{visits,choices,routes}};return forecastCache.result}
function forecastSignRoute(p,dir){const routes={};const visits=new Set;for(const kind of ['y','g','d','k']){let pos=ENTRY,heading=1,nav={},used=false,trace=[pos];for(let steps=0;steps<W*H*8&&pos!==OFFICE;steps++){let next;if(pos===p&&!used){const n=pos+dirs[dir];if(near(pos).includes(n)&&walkable(S.tiles[n])){next=n;heading=dir;used=true;nav.stack=[pos]}}if(next==null){const move=MazeAI.nextStep({from:pos,goal:OFFICE,kind,heading,nav,tiles:S.tiles,width:W,height:H,guided:false,leader:null});next=move.pos;heading=move.heading}if(next===pos)break;pos=next;trace.push(pos);if(trace.length>W*H*8)break}routes[kind]=trace;if(used)for(const cell of trace)visits.add(cell)}return {routes,visits}}
const ROOM_SIZES=Object.fromEntries(Object.entries(TYPES).map(([kind,t])=>[kind,t.size]));
function roomCells(p,kind){let [w,h]=ROOM_SIZES[kind],[x,y]=xy(p);if(x+w>W||y+h>H)return null;let cells=[];for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)cells.push(p+dy*W+dx);return cells}
function roomFits(r,kind){let expected=roomCells(r.cells[0],kind);return !!expected&&expected.length===r.cells.length&&expected.every(p=>r.cells.includes(p))}
function clearForRoom(cells){return !!cells&&cells.every(n=>S.tiles[n]==='floor'&&!roomAt(n))}
function placementCheck(p,kind,ignoreId=null){const k=TYPES[kind],[w,h]=k.size,cells=roomCells(p,kind);if(S.wave+1<k.unlock)return {ok:false,color:'red',reason:`第${k.unlock}話で解放`,cells:cells||[]};if(residentCount(kind,ignoreId)>=k.limit)return {ok:false,color:'red',reason:`${k.name}は配置済みです（${k.limit}人まで）。退去後に再配置できます。`,cells:cells||[]};if(!cells)return {ok:false,color:'red',reason:'マップ外にはみ出します',cells:[]};if(cells.some(n=>S.tiles[n]==='entry'||S.tiles[n]==='office'))return {ok:false,color:'red',reason:'入口・管理室には置けません',cells};if(cells.some(n=>S.tiles[n]==='bedrock'))return {ok:false,color:'red',reason:'掘れない岩盤があります',cells};let existing=roomAt(p);if(cells.some(n=>{let r=roomAt(n);return r&&r.id!==ignoreId&&!(r===existing&&freeRoom(r)&&roomFits(r,kind))})||cells.some(n=>Object.hasOwn(S.equip,n)))return {ok:false,color:'red',reason:'ほかの部屋・設備と重なります',cells};if(cells.some(n=>S.tiles[n]!=='floor'))return {ok:false,color:'yellow',reason:'必要な広さの空き床がありません',cells};if(S.money<k.cost&&ignoreId==null)return {ok:false,color:'yellow',reason:`管理費が不足しています（必要${k.cost}）`,cells};return {ok:true,color:'green',reason:`${k.name} ${w}×${h}／管理費${k.cost}`,cells}}
const SIGN_DIRECTIONS=['上','右','下','左'],SIGN_ARROWS=['↑','→','↓','←'];
function signDirectionOptions(p){return dirs.map((delta,dir)=>({dir,pos:p+delta})).filter(a=>near(p).includes(a.pos)&&walkable(S.tiles[a.pos]))}
function cancelSignPlacement(){pendingSign=null;hideModal();renderTools();render()}
function confirmSignDirection(dir){if(!pendingSign)return false;const p=pendingSign.pos,from=pendingSign.moveFrom??null;if(!equipmentPlacementCheck(p,'fake_sign',from).ok||!signDirectionOptions(p).some(a=>a.dir===dir)){message('誘導できる方向がありません');cancelSignPlacement();return false}pendingSign.dir=dir;renderTools();render();showModal(from!=null?'偽の案内看板・移動確認':'偽の案内看板・設置確認',`<p>選択中：偽の案内看板</p><p>誘導方向：<b>${SIGN_DIRECTIONS[dir]} ${SIGN_ARROWS[dir]}</b><br>${from!=null?'移動費用：無料（追加消費なし）':'設置費用：管理費40'}</p><p>対象：ヨシダ・ゲン・権田・ハンコ主任</p><p>ハカリさん・立花には効果がありません。</p><p>水色：通常の予想経路／オレンジ：誘導後の予想経路</p>`,[[from!=null?'移動を確定する':'設置を確定する',()=>{hideModal();if(pendingSign?.pos===p&&pendingSign.dir===dir){if(from!=null)moveEquipment(from,p,dir);else placeEquipment(p,'fake_sign',dir)}pendingSign=null;renderTools();render()}],['キャンセル',cancelSignPlacement]]);return true}
function placeEquipment(p,kind,dir=null){const item=EQUIPMENT[kind],check=equipmentPlacementCheck(p,kind);if(!check.ok){sfx('ui_error');message(check.reason);return false}if(kind==='fake_sign'&&dir==null){pendingSign={pos:p,dir:null};sfx('ui_click');message('通れる方向の矢印を選んでください（未確定・管理費消費なし）');renderTools();render();return false}if(kind==='fake_sign'&&!signDirectionOptions(p).some(a=>a.dir===dir)){sfx('ui_error');message('誘導できる方向がありません');return false}if(!spend(item.cost))return false;S.equip[p]={id:S.nextId++,kind,cool:0,disabled:false,dir,enhancedUntil:0,paidCost:item.cost,everUsed:false,everDisabled:false};sfx('trap_place');message(`${item.name}を設置！${kind==='fake_sign'?` 誘導：${SIGN_ARROWS[dir]}`:''}`);return true}
function moveEquipment(fromPos,toPos,dir=null){if(S.phase!=='build'){sfx('ui_error');message('戦闘中は設備を移動できません');return false}const eq=S.equip[fromPos];if(!eq){equipMoveSource=null;sfx('ui_error');message('移動する設備が見つかりません');return false}if(fromPos===toPos){equipMoveSource=null;sfx('ui_click');message('設備の移動をキャンセルしました');return true}const check=equipmentPlacementCheck(toPos,eq.kind,fromPos);if(!check.ok){sfx('ui_error');message(check.reason);return false}if(eq.kind==='fake_sign'&&dir==null){pendingSign={pos:toPos,dir:null,moveFrom:fromPos};equipMoveSource=null;sfx('ui_click');message('移動先の誘導方向（↑→↓←）を選んでください');renderTools();render();return false}if(eq.kind==='fake_sign'&&!signDirectionOptions(toPos).some(a=>a.dir===dir)){sfx('ui_error');message('誘導できる方向がありません');return false}delete S.equip[fromPos];S.equip[toPos]={...eq,dir:eq.kind==='fake_sign'?dir:eq.dir};for(const enemy of S.enemies)if(enemy.signPending?.id===eq.id)enemy.signPending=null;equipMoveSource=null;selected=toPos;sfx('trap_place');message(`${EQUIPMENT[eq.kind].name}を移動しました${eq.kind==='fake_sign'?`（誘導：${SIGN_ARROWS[dir]}）`:''}`);return true}
function removeEquipment(p){if(S.phase!=='build'){sfx('ui_error');message('戦闘中は設備を撤去できません');return false}const eq=S.equip[p];if(!eq){sfx('ui_error');message('設備がありません');return false}const refund=!eq.disabled&&!eq.everUsed&&!eq.everDisabled&&Number.isFinite(eq.paidCost)&&eq.paidCost>0?eq.paidCost:0;delete S.equip[p];for(const enemy of S.enemies)if(enemy.signPending?.id===eq.id)enemy.signPending=null;if(pendingSign?.pos===p||pendingSign?.moveFrom===p)pendingSign=null;if(equipMoveSource===p)equipMoveSource=null;S.money+=refund;sfx('trap_remove');message(`設備を撤去しました。管理費＋${refund}`);return true}
function retireResident(id){if(S.phase!=='build'){sfx('ui_error');message('戦闘中は退去できません');return false}const resident=S.units.find(u=>u.id===id);if(!resident)return false;const room=S.rooms.find(r=>r.id===resident.room);if(!room)return false;const refund=Number.isFinite(resident.paidCost)&&resident.paidCost>0?resident.paidCost:0;S.units=S.units.filter(u=>u.id!==id);S.rooms=S.rooms.filter(r=>r.id!==room.id);for(const c of room.cells)S.tiles[c]='floor';S.money+=refund;selectedResident=null;if(S.moveSource===id)S.moveSource=null;sfx('retire');message(`${TYPES[resident.kind].name}が退去しました。管理費＋${refund}`);renderTools();render();return true}
function doTile(p){
  selected=p;
  let t=S.tiles[p],r=roomAt(p),eq=S.equip[p];
  let roomResident=r?S.units.find(u=>u.room===r.id&&u.hp>0):null;
  let tapped=S.units.find(u=>u.pos===p&&u.hp>0)||roomResident;
  selectedResident=tapped?.id??null;
  if(S.phase!=='build'){sfx('ui_click');render();return}
  if(S.moveSource!=null){
    let u=S.units.find(a=>a.id===S.moveSource),kind=u?.kind,old=S.rooms.find(a=>a.id===u?.room);
    if(!u){S.moveSource=null;sfx('ui_error');message('引っ越す住人が見つかりません')}
    else if(old&&p===old.cells[0]){S.moveSource=null;sfx('ui_click');message(`${TYPES[kind].name}の移動をキャンセルしました`)}
    else{
      let check=placementCheck(p,kind,old?.id);
      if(!check.ok){sfx('ui_error');message(check.reason)}
      else if(r&&!freeRoom(r)&&r!==old){sfx('ui_error');message('入居中の部屋には引っ越せません')}
      else if(r&&!roomFits(r,kind)){sfx('ui_error');message('サイズが合いません')}
      else{if(!r){r={id:S.nextId++,cells:check.cells};S.rooms.push(r)}u.room=r.id;u.pos=center(r);if(old&&old!==r){S.rooms=S.rooms.filter(a=>a!==old)}S.moveSource=null;selectedResident=u.id;sfx('resident_move');message(`${TYPES[u.kind].name}が引っ越しました`)}
    }
    renderTools();render();return;
  }
  if(equipMoveSource!=null){
    moveEquipment(equipMoveSource,p);
    renderTools();render();return;
  }
  if(mode==='retire'){
    let resident=r&&S.units.find(u=>u.room===r.id);
    if(!resident){sfx('ui_error');message('退去させる住人の部屋を選んでください')}
    else{sfx('ui_click');const refund=Number.isFinite(resident.paidCost)?resident.paidCost:0;showModal('住人の退去確認',`<p>${TYPES[resident.kind].name}を退去させますか？</p><p>入居費用${refund}を返還します。部屋は通常の床として残ります。</p>`,[['退去する',()=>{hideModal();retireResident(resident.id)}],['キャンセル',hideModal]])}
    renderTools();render();return;
  }
  if(mode==='remove'){removeEquipment(p);renderTools();render();return}
  if(eq){equipMoveSource=p;pendingSign=null;sfx('ui_click');message(`${EQUIPMENT[eq.kind].name}を選択中：移動先のマスをクリック（同じマスで解除）`);renderTools();render();return}
  const placingLunchboxInRoom=mode==='lunchbox'&&r&&!S.units.some(u=>u.pos===p);
  if(r&&!freeRoom(r)&&!placingLunchboxInRoom){
    let resident=S.units.find(u=>u.room===r.id),[w,h]=ROOM_SIZES[resident.kind];
    S.moveSource=resident.id;pendingSign=null;selectedResident=resident.id;sfx('ui_click');
    message(`${TYPES[resident.kind].name}を選択中：移動先の${w}×${h}空き床の左上をクリック（同じ左上マスで解除）`);
    renderTools();render();return;
  }
if(mode==='dig'){let [x,y]=xy(p);if(t==='bedrock'){sfx('ui_error');message('ここは硬い岩盤なので掘れません')}else if(t!=='wall'){sfx('ui_error');message('ここは掘削済みです')}else if(x===0||x===W-1||y===0||y===H-1){sfx('ui_error');message('外周は掘削できません')}else if(!near(p).some(n=>walkable(S.tiles[n]))){sfx('ui_error');message('既存の床に隣接する壁だけ掘れます')}else if(spend(5)){S.tiles[p]='floor';sfx('dig');message('土を掘りました！');moguruSay('よいしょ、よいしょ！');requestAnimationFrame(()=>playDigEffect(p))}}
else if(mode==='bedrock_break')breakBedrock(p);
else if(mode==='fill'){if(t!=='floor'){sfx('ui_error');message('通常の床だけ埋め戻せます（入口・管理室・岩盤は対象外）')}else if(r||eq||S.units.some(u=>u.pos===p)){sfx('ui_error');message('部屋・設備・住人がある床は埋め戻せません')}else{let wasConnected=!!bfs(ENTRY,OFFICE);S.tiles[p]='wall';if(wasConnected&&!bfs(ENTRY,OFFICE)){S.tiles[p]='floor';sfx('ui_error');message('入口から管理室への通路を遮断するため埋め戻せません')}else{S.money+=5;sfx('fill');message('土砂を回収！ 管理費+5（1マス埋め戻し）')}}}
else if(mode==='room'){let [x,y]=xy(p);let cells=[p,p+1,p+W,p+W+1];if(x>=W-1||y>=H-1||cells.some(n=>S.tiles[n]!=='floor'||roomAt(n))){sfx('ui_error');message('2×2の空いた床が必要です（左上を選択）')}else {S.rooms.push({id:S.nextId++,cells});sfx('room_register');message('新しい部屋を登録しました！');requestAnimationFrame(()=>chooseResidentForRoom(p))}}
else if(mode==='unroom'){if(!r){sfx('ui_error');message('登録された部屋を選んでください')}else if(!freeRoom(r)){sfx('ui_error');message('入居中の部屋は解除できません')}else{S.rooms=S.rooms.filter(a=>a!==r);sfx('room_unreg');message('部屋登録を解除しました')}}
else if(TYPES[mode]){let check=placementCheck(p,mode);if(!check.ok){sfx('ui_error');message(check.reason)}else if(S.units.length>=6){sfx('ui_error');message('最大6人まで入居できます')}else if(spend(TYPES[mode].cost)){if(!r){r={id:S.nextId++,cells:check.cells};S.rooms.push(r)}let k=TYPES[mode];S.units.push({id:S.nextId++,kind:mode,room:r.id,pos:center(r),hp:k.hp,paidCost:k.cost,act:'待機',clock:0,attack:0,moves:0,sleep:0,alarm:0,awake:0,active:0,hits:0,patrolDir:1,repairs:0});sfx('resident_place');message(`${k.name}の部屋ができました！ 入居完了！`)}}
else if(mode==='move'){sfx('ui_error');message('引っ越す住人の部屋を選んでください')}
else if(EQUIPMENT[mode])placeEquipment(p,mode);
else sfx('ui_click');
renderTools();render()}
function prepare(){for(let u of S.units){u.pos=home(u);u.hp=TYPES[u.kind].hp;u.attack=0;u.moves=0;u.sleep=0;u.alarm=0;u.alarmCooldownSeen=null;u.alarmOutsideSeen=[];u.alarmBuffUntil=0;u.awake=0;u.active=0;u.hits=0;u.targetId=null;u.wakeReason=null;u.wakeTarget=null;u.act=u.kind==='dos'?'睡眠':'待機';u.repairs=0;u.repairTarget=null;u.repairClock=0;u.enhanceTarget=null;u.enhanceClock=0;u.comboReady=0;u.lureReady=0;u.lureTargetId=null;u.lureFlashUntil=0;u.patrolDir=1;u.sporeCool=0;u.sporePlaceAt=0;u.showoff=false;u.restIdle=0;u.restHealClock=0;u.restFlashUntil=0;u.lastCombatAt=null}for(let e of Object.values(S.equip)){e.everDisabled ||= !!e.disabled;e.cool=0;e.disabled=false;e.pulseUntil=0;e.enhancedUntil=0;e.enhancedBy=null;e.usedBy=[]}S.destroyedEquip=[];S.repairedEquipIds=[];S.spores=[];S.enemies=[];S.queue=[];S.time=0;S.spawnAt=0;S.spawned=0;S.kills=0;S.earned=0;S.bonusEarned=0;S.progress=0;S.fallen=new Set;S.alarm=0;S.signals=[];S.fx=[]}
function addFx(kind,pos,duration){if(S.phase==='battle'&&Number.isInteger(pos))S.fx.push({kind,pos,start:S.time,duration})}
function playDigEffect(pos){if(S.phase!=='build'||S.tiles[pos]!=='floor')return;const tile=$('map').children[pos];if(!tile)return;const fx=document.createElement('span');fx.className='map-effect dig-effect';fx.innerHTML='<img src="assets/effects/effect_dig.png" alt="" onerror="this.style.display=\'none\'">';tile.append(fx);fx.addEventListener('animationend',()=>fx.remove(),{once:true})}
function start(){if(S.phase!=='build')return;if(!S.units.length){sfx('ui_error');message('まず住人を入居させてください');showModal('まだ侵攻を開始できません','<p>住人が配置されていません。「住まい」タブから住人を1人以上配置してください。</p>',[['確認',hideModal]]);return}if(!bfs(ENTRY,OFFICE)){sfx('ui_error');message('管理室まで通路が繋がっていません');showModal('まだ侵攻を開始できません','<p>入口から管理室まで通路がつながっていません。「掘る」タブで道をつなげてください。</p>',[['確認',hideModal]]);return}S.moveSource=null;equipMoveSource=null;pendingSign=null;battleSnapshot=clone(S);prepare();initStats();S.phase='battle';S.paused=false;S.speed=1;S.queue=waveQueue(STAGE_DATA[S.wave]);checkpoint=checkpoint||clone({...S,phase:'build'});sfx('wave_start');bgm('battle');bgmPause(false);message(`第${S.wave+1}回の立ち退き業者が接近中！`);moguruSay('みんな、立ち退き業者が来ましたー！');renderTools();render()}
function markResidentCombat(u){if(!u||!TYPES[u.kind])return;if(u.restIdle>0){const st=residentStat(u);if(st)st.restStops++}u.lastCombatAt=S.time;u.restIdle=0;u.restHealClock=0}
function damage(v,n,source,attacker){if(v.hp<=0)return;if(source==='enemy')markResidentCombat(v);else if(['resident','combo','resident_special'].includes(source))markResidentCombat(attacker);const base=n;if(source==='resident'&&attacker?.alarmBuffUntil>S.time){n*=1.2;const st=residentStat(attacker),b=residentStat(S.units.find(u=>u.id===attacker.alarmSourceId));if(st)st.alarmBonus+=(n-base);if(b)b.alarmBonus+=(n-base)}let actual=Math.min(v.hp,n);v.hp=Math.max(0,v.hp-n);if(actual>0&&['enemy','resident','combo','resident_special','poison','trap'].includes(source))addFx('attack',v.pos,.26);
  if(actual>0){if(source==='enemy')sfx('attack_enemy');else if(source==='resident')sfx('attack_resident');else if(source==='combo')sfx('combo')}
  if(source==='enemy'){let st=residentStat(v);if(st)st.taken+=actual}
  else{let st=enemyStat(v);if(st)st.taken+=actual;if(['resident','combo','resident_special','poison'].includes(source)){let a=residentStat(attacker);if(a){a.dealt+=actual;if(source==='resident'){a.normalDamage+=actual;if(attacker?.kind==='mie'&&attacker.lureTargetId!=null)a.lureAttacks++}else if(source==='combo'){a.comboDamage+=actual;if(attacker?.kind==='mie'&&attacker.lureTargetId!=null)a.lureCombos++}else if(source==='poison')a.poisonDamage+=actual;else a.specialDamage+=actual}}else if(source==='trap'){let a=equipStat(attacker);if(a)a.dealt+=actual}}
  if(v.hp===0){if(source==='enemy'){S.fallen.add(v.id);let st=residentStat(v);if(st){st.fallen=true;if(v.kind==='pika'&&v.repairTarget!=null)st.repairInterrupts++}if(v.kind==='mie')for(const enemy of S.enemies)if(enemy.lure?.owner===v.id)cancelMieLure(enemy)}else{if(v.lure)cancelMieLure(v);S.kills++;sfx('enemy_defeat');let st=enemyStat(v);if(st)st.defeated=true;if(['resident','combo','resident_special','poison'].includes(source)){let a=residentStat(attacker);if(a){a.kills++;if(source==='poison')a.poisonKills++}}else if(source==='trap'){let a=equipStat(attacker);if(a)a.kills++}if(!v.rewarded){v.rewarded=true;let pay=ENEMIES[v.kind].reward;S.earned+=pay;S.money+=pay;if(st)st.reward=pay;message(`忘れ物回収！ +${pay}（${ENEMIES[v.kind].name}）`)}}}
  if(actual>0&&source!=='enemy'&&source!=='resident'&&source!=='combo')message(`${source==='trap'?EQUIPMENT[S.equip[attacker]?.kind]?.name||'罠':source==='poison'?'マヨイモの毒':TYPES[attacker?.kind]?.name||'住人'}：${fmt(actual)}ダメージ`);
  if(source==='resident'&&attacker?.kind!=='mie'&&v.hp>0){const mie=S.units.find(u=>u.kind==='mie'&&u.hp>0&&u.comboReady<=S.time&&isShowoff(u)&&dist(u.pos,v.pos)<=1&&dist(u.pos,attacker.pos)<=3&&activeAlly(attacker));if(mie){mie.comboReady=S.time+3;const st=residentStat(mie);if(st)st.combos++;damage(v,8,'combo',mie);addFx('alert',mie.pos,.3)}}
}
function enhancedAttack(eq,e,amount){if(!enhanced(eq)||!amount||e.hp<=0)return;const u=S.units.find(u=>u.id===eq.enhancedBy);if(!u)return;const before=e.hp;damage(e,amount,'resident_special',u);const st=residentStat(u);if(st)st.enhancedDamage+=Math.min(before,amount)}
function applyPoison(e,owner){if(e.hp<=0)return;const st=residentStat(S.units.find(u=>u.id===owner));if(st)st.poisonApplications++;if(e.poison&&e.poison.until>S.time){e.poison.until=S.time+3;return}e.poison={owner,until:S.time+3,nextTick:S.time+1}}
function tickPoison(e){const po=e.poison;if(!po||e.hp<=0)return;const owner=S.units.find(u=>u.id===po.owner);let guard=0;while(e.hp>0&&po.nextTick<=S.time+1e-8&&po.nextTick<=po.until+1e-8&&guard++<5){damage(e,2,'poison',owner);po.nextTick+=1}if(S.time>=po.until)e.poison=null}
const radius=(a,b,n=3)=>Math.abs(xy(a)[0]-xy(b)[0])+Math.abs(xy(a)[1]-xy(b)[1])<=n;
function activeAlly(u){return u.hp>0&&!(u.kind==='pak'&&u.sleep>0)&&!(u.kind==='dos'&&u.awake<=0&&u.active<=0)}
function isShowoff(u){return S.units.some(other=>other!==u&&activeAlly(other)&&dist(u.pos,other.pos)<=3)}
function enhanced(eq){return !!eq&&!eq.disabled&&eq.enhancedUntil>S.time}
function enhancedTrigger(eq){if(!enhanced(eq))return;const st=residentStat(S.units.find(u=>u.id===eq.enhancedBy));if(st)st.enhancedTriggers++}
function enhanceStep(u,dt){const current=Object.entries(S.equip).find(([,e])=>enhanced(e)&&e.enhancedBy===u.id);if(current){u.act='設備強化中';moveUnit(u,home(u),TYPES.pika.move);return}
  const eligible=Object.entries(S.equip).map(([p,e])=>({p:Number(p),e})).filter(({p,e})=>!e.disabled&&!enhanced(e)&&dist(home(u),p)<=4&&near(p).some(n=>walkable(S.tiles[n])&&dist(u.pos,n)<Infinity)).sort((a,b)=>dist(u.pos,a.p)-dist(u.pos,b.p)||a.p-b.p);
  const target=eligible[0];if(!target){u.enhanceTarget=null;u.enhanceClock=0;u.act='巡回中';moveUnit(u,home(u),TYPES.pika.move);return}
  if(u.enhanceTarget!==target.e.id){u.enhanceTarget=target.e.id;u.enhanceClock=0}
  const nearby=near(target.p).filter(n=>walkable(S.tiles[n])&&dist(u.pos,n)<Infinity).sort((a,b)=>dist(u.pos,a)-dist(u.pos,b)||a-b);
  if(!near(target.p).includes(u.pos)){u.act='設備強化へ移動中';moveUnit(u,nearby[0],TYPES.pika.move);return}
  u.act='設備を強化中';u.enhanceClock+=dt;if(u.enhanceClock>=3){target.e.enhancedUntil=S.time+15;target.e.enhancedBy=u.id;u.enhanceClock=0;u.enhanceTarget=null;let st=residentStat(u);if(st)st.enhances++;sfx('enhance');message(`ピカピカリが${EQUIPMENT[target.e.kind].name}を15秒間強化！`)}
}
function repairStep(u,dt){let st=residentStat(u),target=S.destroyedEquip?.find(t=>t.id===u.repairTarget),eligible=t=>!t.restored&&!S.repairedEquipIds.includes(t.id)&&dist(home(u),t.pos)<=6&&near(t.pos).some(n=>walkable(S.tiles[n])&&dist(u.pos,n)<Infinity);
  if(u.repairTarget!=null&&!target){u.repairTarget=null;u.repairClock=0;if(st)st.repairInterrupts++}
  if(!target&&u.repairs<2){target=S.destroyedEquip.filter(eligible).sort((a,b)=>dist(u.pos,a.pos)-dist(u.pos,b.pos)||a.id-b.id)[0];if(target){u.repairTarget=target.id;u.repairClock=0}}
  if(!target){enhanceStep(u,dt);return}
  const destinations=near(target.pos).filter(n=>walkable(S.tiles[n])&&dist(u.pos,n)<Infinity).sort((a,b)=>dist(u.pos,a)-dist(u.pos,b)||a-b);
  if(!destinations.length){u.repairTarget=null;u.repairClock=0;if(st)st.repairInterrupts++;u.act='巡回中';return}
  if(!near(target.pos).includes(u.pos)){u.act='修理対象へ移動中';moveUnit(u,destinations[0],TYPES.pika.move);return}
  u.act='修理中';u.repairClock+=dt;if(u.repairClock>=6){if(!S.equip[target.pos]){S.equip[target.pos]={id:target.id,kind:target.kind,cool:0,disabled:false,lunchboxWave:target.lunchboxWave,lunchboxUses:target.lunchboxUses||0};target.restored=true;S.repairedEquipIds.push(target.id);u.repairs++;if(st){st.repairs++;st.repairIds.push(target.id)}const deviceStat=equipStat(target.pos);if(deviceStat)deviceStat.repaired++;sfx('repair');message('ピカピカリが設備を修理しました！')}else if(st)st.repairInterrupts++;u.repairTarget=null;u.repairClock=0;u.act='修理完了'}
}
function patrolStep(u){if(u.moves>0)return;const allowed=reachableWithin(home(u),TYPES.mayo.range),d=u.patrolDir??1;for(const turn of [1,0,3,2]){let dir=(d+turn)%4,n=u.pos+dirs[dir];if(!near(u.pos).includes(n)||!walkable(S.tiles[n])||!allowed.has(n))continue;if(S.units.some(other=>other!==u&&other.hp>0&&other.pos===n))continue;const old=u.pos;u.patrolDir=dir;u.pos=n;u.moves=TYPES.mayo.move;let st=residentStat(u);if(st)st.patrolSteps++;S.spores??=[];if(S.time>=(u.sporePlaceAt||0)&&S.tiles[old]==='floor'&&!S.spores.some(sp=>sp.pos===old&&sp.until>S.time)){S.spores.push({pos:old,until:S.time+5,owner:u.id,hits:[]});u.sporePlaceAt=S.time+2;if(st){st.sporeTiles++;st.spores++}}u.act='巡回中';return}u.act='巡回待機'}
function supported(e,kind){return S.enemies.some(other=>other.hp>0&&other.kind===kind&&other.id!==e.id&&radius(e.pos,other.pos,3))}
function enemyBonuses(e){return {speed:supported(e,'h')?1.15:1,attack:supported(e,'k')?1.2:1,work:supported(e,'k')?1.2:1,chief:S.enemies.some(a=>a.hp>0&&a.kind==='t'&&a.rallyUntil>S.time&&radius(e.pos,a.pos,3))?1.1:1}}
function guideActive(e){return e.kind!=='h'&&S.enemies.some(a=>a.kind==='h'&&a.hp>0&&a.id!==e.id&&dist(e.pos,a.pos)<=3)}
function followLeader(e){return S.enemies.filter(a=>a.hp>0&&a.id!==e.id&&a.kind!=='k'&&dist(e.pos,a.pos)<=3).sort((a,b)=>dist(e.pos,a.pos)-dist(e.pos,b.pos)||a.id-b.id)[0]||null}
function effectiveSlow(e){return e.stickyUntil>S.time?.6:(e.slowUntil>S.time?.7:1)}
const GEN_DANGER=new Set(['spike','pitfall']);
function genDangerAt(p){const eq=S.equip[p];return !!eq&&!eq.disabled&&GEN_DANGER.has(eq.kind)}
function genSafePath(from){const tiles=S.tiles.map((t,p)=>genDangerAt(p)&&p!==from?'wall':t);return MazeAI.shortest(from,OFFICE,tiles,W,H)}
function genAvoid(e,next){if(e.kind!=='g'||!genDangerAt(next))return next;const eq=S.equip[next],stat=enemyStat(e);e.seenTrapIds??=[];if(!e.seenTrapIds.includes(eq.id)){e.seenTrapIds.push(eq.id);if(stat)stat.seenTraps++}const safe=genSafePath(e.pos);if(safe?.length>1&&safe[1]!==next){if(stat){stat.detours++;const direct=MazeAI.shortest(e.pos,OFFICE,S.tiles,W,H);stat.detourExtra+=Math.max(0,safe.length-(direct?.length||safe.length))}e.heading=dirs.indexOf(safe[1]-e.pos);e.nav.stack=[e.pos];return safe[1]}return next}
function redirectBySign(e,guided){if(guided||!['y','g','d','k'].includes(e.kind))return null;for(const [pStr,sign] of Object.entries(S.equip)){if(sign.kind!=='fake_sign'||sign.disabled)continue;const p=Number(pStr),range=enhanced(sign)?1:0;if(dist(e.pos,p)>range||(e.signUsed||[]).includes(sign.id))continue;const n=e.pos+dirs[sign.dir];if(!near(e.pos).includes(n)||!walkable(S.tiles[n]))continue;sign.everUsed=true;e.signUsed??=[];e.signUsed.push(sign.id);e.signPending={id:sign.id,pos:p,origin:e.pos};const before=dist(e.pos,OFFICE),after=dist(n,OFFICE);const extra=Number.isFinite(before)&&Number.isFinite(after)?Math.max(0,after-before+1):0;const stat=equipStat(p);if(stat){stat.redirects++;stat.uses++;stat.extraSteps+=extra}recordDeviceImpact(p,e);enhancedTrigger(sign);e.heading=sign.dir;e.nav??={};e.nav.stack=[e.pos];sfx('trap_sign');message(`${ENEMIES[e.kind].name}が偽の看板に誘導された！`);return n}return null}
function equipmentOnEnter(e,p){const eq=S.equip[p];if(eq&&!eq.disabled&&e.kind==='g'&&GEN_DANGER.has(eq.kind)){const st=enemyStat(e);if(st)st.immunePasses++;sfx('trap_evade');message('ゲンが危険な罠を見抜いて無傷で通過した')}else if(eq&&!eq.disabled&&eq.cool<=0){if(['spike','noise','sticky','pitfall'].includes(eq.kind))eq.everUsed=true;const stat=equipStat(p);if(['spike','noise','sticky','pitfall'].includes(eq.kind))recordDeviceImpact(p,e);if(eq.kind==='spike'){eq.cool=3;if(stat)stat.uses++;enhancedTrigger(eq);const normal=(e.kind==='t'?10:20)*(enhanced(eq)?1.25:1),bonus=e.kind==='d'?5:0,hpBefore=e.hp;if(stat){stat.spikeNormalDamage+=Math.min(hpBefore,normal);stat.spikeGondaBonus+=Math.min(Math.max(0,hpBefore-normal),bonus)}const st=enemyStat(e);if(e.kind==='d'&&st){st.gondaSpikeSteps++;st.gondaSpikeNormal+=Math.min(hpBefore,normal);st.gondaSpikeBonus+=Math.min(Math.max(0,hpBefore-normal),bonus)}sfx('trap_spike');damage(e,normal+bonus,'trap',p);message('トゲ罠が発動！')}
    else if(eq.kind==='noise'){eq.cool=3;eq.pulseUntil=S.time+.45;if(stat){stat.uses++;stat.specialTriggers++}sfx('trap_noise');const count=signal(p,6+(enhanced(eq)?1:0),'騒音装置');if(stat)stat.awakened+=count;enhancedTrigger(eq);for(const target of S.enemies.filter(v=>v.hp>0&&dist(p,v.pos)<=6)){if(target!==e)recordDeviceImpact(p,target);damage(target,5,'trap',p)}message('騒音装置が鳴り響いた！')}
    else if(eq.kind==='sticky'){eq.cool=5;e.stickyUntil=Math.max(e.stickyUntil||0,S.time+3+(enhanced(eq)?1:0));if(stat){stat.uses++;stat.specialTriggers++;if(!stat.slowedIds.includes(e.id))stat.slowedIds.push(e.id)}enhancedTrigger(eq);sfx('trap_sticky');damage(e,5,'trap',p);enhancedAttack(eq,e,3);message('ネバネバ床で業者が減速！')}
    else if(eq.kind==='pitfall'){const boosted=enhanced(eq),booster=S.units.find(u=>u.id===eq.enhancedBy);enhancedTrigger(eq);eq.disabled=true;e.freezeUntil=Math.max(e.freezeUntil||0,S.time+2+(boosted?1:0));if(stat){stat.uses++;stat.specialTriggers++;stat.stoppedTime+=2+(boosted?1:0)}sfx('trap_pitfall');damage(e,15,'trap',p);if(boosted&&booster&&e.hp>0){const before=e.hp;damage(e,8,'resident_special',booster);const a=residentStat(booster);if(a)a.enhancedDamage+=Math.min(before,8)}message('落とし穴！ 業者が足止めされた')}}
  for(const sp of S.spores||[])if(sp.pos===p&&sp.until>S.time&&!(sp.hits||[]).includes(e.id)){sp.hits??=[];sp.hits.push(e.id);e.slowUntil=Math.max(e.slowUntil||0,S.time+3);applyPoison(e,sp.owner);const st=residentStat(S.units.find(u=>u.id===sp.owner));if(st){st.sporeHits++;if(!st.slowedIds.includes(e.id))st.slowedIds.push(e.id)}}}
function equipmentTick(){for(const [pStr,eq] of Object.entries(S.equip)){if(eq.kind!=='haunted_tv'||eq.disabled||eq.cool>0)continue;const p=Number(pStr),target=S.enemies.filter(e=>e.hp>0&&!['h','t'].includes(e.kind)&&dist(e.pos,p)<=2&&(e.tvImmuneUntil||0)<=S.time).sort((a,b)=>dist(a.pos,p)-dist(b.pos,p)||a.id-b.id)[0];if(!target)continue;eq.everUsed=true;eq.cool=enhanced(eq)?9:12;target.tvImmuneUntil=S.time+6;const back=(target.heading+2)%4;let dest=target.pos;for(let i=0;i<2;i++){const n=dest+dirs[back];if(!near(dest).includes(n)||!walkable(S.tiles[n])){dest=target.pos;break}dest=n}const moved=dest!==target.pos;if(!moved){target.freezeUntil=Math.max(target.freezeUntil||0,S.time+1);message('おばけテレビ！ 業者が立ちすくんだ')}else{target.pos=dest;target.moves=Math.max(target.moves,0.2);target.nav??={};target.nav.stack=[dest];message('おばけテレビ！ 業者が2マス後退！')}sfx('trap_tv');const st=equipStat(p);if(st){st.uses++;st.specialTriggers++;if(moved&&!st.pushedIds.includes(target.id))st.pushedIds.push(target.id)}recordDeviceImpact(p,target);enhancedTrigger(eq);damage(target,10,'trap',p);enhancedAttack(eq,target,5)}}
function gondaDestroy(e,p,afterSpike=false){const target=S.equip[p];if(e.hp<=0||!target||target.disabled)return false;S.destroyedEquip??=[];S.destroyedEquip.push({id:target.id??`legacy-${p}`,pos:Number(p),kind:target.kind,lunchboxWave:target.lunchboxWave,lunchboxUses:target.lunchboxUses||0,restored:false});const deviceStat=equipStat(p);if(deviceStat)deviceStat.destroyed++;delete S.equip[p];const st=enemyStat(e);if(st){st.destroyed++;if(afterSpike)st.gondaSpikeBreaks++}sfx('equip_destroy');message(afterSpike?'権田がトゲ罠のダメージを受けてから破壊！':'権田が設備を破壊！');return true}
// Once per game-time step, each resident can receive at most one delivery.
function lunchboxTick(){if(S.phase!=='battle')return;const healedThisStep=new Set;
  for(const [pStr,box] of Object.entries(S.equip).sort((a,b)=>Number(a[0])-Number(b[0]))){
    if(box.kind!=='lunchbox'||box.disabled||box.cool>0)continue;
    if(box.lunchboxWave!==S.wave){box.lunchboxWave=S.wave;box.lunchboxUses=0}
    if((box.lunchboxUses||0)>=2)continue;
    const p=Number(pStr),candidates=S.units.filter(u=>u.hp>0&&u.hp<=TYPES[u.kind].hp*.5&&!healedThisStep.has(u.id)&&dist(p,u.pos)<=3).sort((a,b)=>a.hp/TYPES[a.kind].hp-b.hp/TYPES[b.kind].hp||a.id-b.id);
    const target=candidates[0];if(!target)continue;
    const boosted=enhanced(box),amount=boosted?30:20,before=target.hp;
    target.hp=Math.min(TYPES[target.kind].hp,target.hp+amount);
    const actual=target.hp-before;if(actual<=0)continue;
    healedThisStep.add(target.id);box.lunchboxUses++;box.cool=10;box.everUsed=true;
    const st=equipStat(p);if(st){st.uses++;st.heals++;st.healedHp+=actual;st.specialTriggers++;if(boosted)st.enhancedHeals++;if(!st.healedIds.includes(target.id))st.healedIds.push(target.id);if(box.lunchboxUses>=2)st.depleted=true}
    if(boosted)enhancedTrigger(box);
    sfx('heal');
    message(boosted?`ピカピカリの強化差し入れ！ ${TYPES[target.kind].name}のHPが${actual}回復！`:`大家さんの差し入れ！ ${TYPES[target.kind].name}のHPが${actual}回復！`);
    if(box.lunchboxUses>=2)message('大家さんの差し入れ箱：残り0回');
  }
}
function nextEnemyMove(e){const pending=e.signPending;if(pending){const sign=S.equip[pending.pos];if(!sign||sign.disabled||sign.id!==pending.id)e.signPending=null;else if(e.pos!==pending.origin&&e.pos!==pending.pos&&near(e.pos).filter(p=>walkable(S.tiles[p])).length>=3){e.signPending=null;const st=equipStat(pending.pos);if(st)st.specialTriggers++;damage(e,8,'trap',pending.pos);if(e.hp<=0)return e.pos}}
  const guided=guideActive(e);if(guided!==e.guided){e.guided=guided;if(e.kind!=='h'&&S.time-(e.lastGuideLog??-100)>=3){message(guided?`ハカリさんが${ENEMIES[e.kind].name}を案内中！`:`${ENEMIES[e.kind].name}への経路案内が解除されました`);e.lastGuideLog=S.time}}
  const sign=redirectBySign(e,guided);if(sign!=null){if(e.lure)cancelMieLure(e);return sign}
  if(e.lure&&!guided){const route=bfs(e.pos,e.lure.door);if(route?.length>1){const next=route[1];e.heading=dirs.indexOf(next-e.pos);return next}if(e.pos===e.lure.door){completeMieLure(e);return e.pos}cancelMieLure(e)}
  const leader=e.kind==='k'&&!guided?followLeader(e):null;
  const decision=MazeAI.nextStep({from:e.pos,goal:OFFICE,kind:e.kind,heading:e.heading??1,nav:e.nav??(e.nav={}),tiles:S.tiles,width:W,height:H,guided,leader});
  if(decision.pos!==e.pos){if(decision.deadEnd&&e.kind==='g'&&S.time-(e.nav.lastDeadLog??-100)>4){message('ゲンが行き止まりを記憶した');e.nav.lastDeadLog=S.time}if(e.kind==='y'&&decision.turn===1&&S.time-(e.nav.lastTurnLog??-100)>4){message('ヨシダが分岐で右折した');e.nav.lastTurnLog=S.time}e.heading=decision.heading}
  return genAvoid(e,decision.pos)}
function enemyEffects(e,dt){const stat=enemyStat(e);if(e.kind==='t'){e.rallyClock=(e.rallyClock??5)-dt;if(e.rallyClock<=0){e.rallyClock=5;e.rallyUntil=S.time+5;if(stat)stat.buffs++;addFx('alert',e.pos,.5);message('立花部長「全員、気合いを入れろ！」攻撃力+10%')}}
  if(e.kind==='h'||e.kind==='k'){e.buffClock=(e.buffClock??0)-dt;if(e.buffClock<=0){e.buffClock=4;if(stat)stat.buffs++;addFx('alert',e.pos,.35);message(`${ENEMIES[e.kind].name}の支援が発動！`)}}}
function signal(pos,radius=4,reason='戦闘'){let awakened=0;S.signals.push({pos,until:S.time+1});for(let u of S.units)if(u.kind==='dos'&&u.hp>0&&dist(pos,u.pos)<=radius&&u.sleep<=0&&u.awake<=0&&u.active<=0){u.awake=2;u.active=7;u.act='起床準備';u.wakeReason=reason;u.wakeTarget=pos;let a=residentStat(u);if(a)a.wakes++;awakened++}if(awakened>0)sfx('dos_wake');return awakened}
function dosStep(u,dt){const k=TYPES.dos;
  if(u.awake>0){u.awake=Math.max(0,u.awake-dt);u.act='起床準備…';return}
  if(u.active>0){u.active=Math.max(0,u.active-dt);const inRange=S.enemies.filter(e=>e.hp>0&&dist(u.pos,e.pos)<=2);
    if(inRange.length&&u.attack<=0){let a=residentStat(u);if(a){a.attacks++;a.areaHits+=inRange.length}sfx('dos_smash');for(const e of inRange)damage(e,k.atk,'resident',u);u.attack=k.interval;u.act='ドスン！範囲攻撃';signal(u.pos,2,'戦闘')}
    else if(inRange.length){u.act='敵を威嚇中'}
    else{const target=S.enemies.filter(e=>e.hp>0&&dist(home(u),e.pos)<=7&&dist(u.pos,e.pos)<Infinity).sort((a,b)=>dist(u.pos,a.pos)-dist(u.pos,b.pos)||a.id-b.id)[0];
      const destination=target?.pos??u.wakeTarget;
      if(destination!=null&&dist(u.pos,destination)<Infinity&&u.pos!==destination){u.act=target?'敵に接近中':'音の方向へ移動中';moveUnit(u,destination,k.move)}else u.act='周囲を警戒'}
    if(u.active<=0)u.act='帰宅中';return}
  if(u.pos!==home(u)){u.act='帰宅中';moveUnit(u,home(u),k.move);return}
  u.act='睡眠 Zzz';const close=S.enemies.filter(e=>e.hp>0&&dist(u.pos,e.pos)<=2).sort((a,b)=>a.id-b.id)[0],noise=S.signals.find(a=>dist(a.pos,u.pos)<=4);
  if(close||noise){u.awake=2;u.active=7;u.wakeTarget=close?.pos??noise.pos;u.wakeReason=close?'近くの業者':'物音';u.act='起床準備';let a=residentStat(u);if(a)a.wakes++;sfx('dos_wake');message('ドスンガ「うるさーい！」')}
}
function step(dt){S.time+=dt;S.alarm=Math.max(0,S.alarm-dt);S.signals=S.signals.filter(a=>a.until>S.time);S.fx=S.fx.filter(f=>S.time-f.start<f.duration);S.spores=(S.spores||[]).filter(sp=>sp.until>S.time);for(let e of Object.values(S.equip))e.cool=Math.max(0,e.cool-dt);for(const ally of S.units){if(ally.hp<=0||!(ally.alarmBuffUntil>S.time-dt))continue;const st=residentStat(S.units.find(u=>u.id===ally.alarmSourceId));if(st)st.alarmActiveSeconds+=Math.min(dt,ally.alarmBuffUntil-(S.time-dt))}
while(S.spawned<S.queue.length&&S.time>=S.queue[S.spawned].at){let kind=S.queue[S.spawned++].kind,k=ENEMIES[kind],id=S.nextId++;S.enemies.push({id,kind,pos:ENTRY,hp:k.hp,attack:0,moves:0,disarm:0,hit:false,rewarded:false,rallyClock:5,heading:1,nav:{},guided:false});if(S.stats){let ordinal=++S.stats.serial[kind];S.stats.enemies[id]={id,kind,name:`${k.name} #${ordinal}`,taken:0,defeated:false,reachedAt:null,workTime:0,disarms:0,destroyed:0,buffs:0,reward:0,steps:0,seenTraps:0,detours:0,immunePasses:0,detourExtra:0,gondaSpikeSteps:0,gondaSpikeNormal:0,gondaSpikeBonus:0,gondaSpikeBreaks:0}}sfx('enemy_spawn');message(`${k.name}が入口に現れた！`)}
equipmentTick();
for(const enemy of S.enemies)tickPoison(enemy);
updateMieLures();
for(let u of S.units){if(u.hp<=0)continue;let k=TYPES[u.kind];u.attack=Math.max(0,u.attack-dt);u.moves-=dt;u.alarm=Math.max(0,u.alarm-dt);let threat=S.enemies.filter(e=>e.hp>0&&dist(home(u),e.pos)<= (u.kind==='pak'?6:k.range+(u.alarmBuffUntil>S.time?2:0))).sort((a,b)=>dist(u.pos,a.pos)-dist(u.pos,b.pos)||a.id-b.id)[0];
if(u.kind==='pak'){if(u.sleep>0){u.sleep-=dt;u.act='満腹で睡眠 Zzz';continue}if(threat){u.targetId=threat.id;let d=dist(u.pos,threat.pos);if(d<=1){u.act='かみつき！';if(u.attack<=0){let a=residentStat(u);if(a)a.attacks++;damage(threat,k.atk,'resident',u);u.attack=k.interval;u.hits++;signal(u.pos,3,'戦闘');if(u.hits>=3){u.sleep=3;u.hits=0;if(a)a.naps++;message('パクゾー「満腹…Zzz」')}}}else {u.act='追跡';moveUnit(u,threat.pos,k.move)}}else{u.targetId=null;u.act='帰宅・巡回';moveUnit(u,home(u),k.move)}}
else if(u.kind==='bibi'){const a=residentStat(u),detected=S.enemies.filter(e=>e.hp>0&&dist(home(u),e.pos)<=k.range).sort((x,y)=>dist(home(u),x.pos)-dist(home(u),y.pos)||x.id-y.id)[0];if(detected){u.targetId=detected.id;u.lastDetectedAt=S.time;if(u.alarm<=0){S.alarm=6;u.alarm=10;u.alarmCooldownSeen=null;if(a){a.alarms++;a.screams++}const allies=S.units.filter(v=>v!==u&&v.hp>0&&dist(u.pos,v.pos)<=6);for(const ally of allies){ally.alarmBuffUntil=Math.max(ally.alarmBuffUntil||0,S.time+6);ally.alarmSourceId=u.id}if(a)a.alarmTargets+=allies.length;sfx('bibi_alarm');signal(u.pos,6,'警報');addFx('alert',u.pos,.6);for(const enemy of S.enemies.filter(e=>e.hp>0&&dist(u.pos,e.pos)<=2)){const before=enemy.hp;damage(enemy,5,'resident_special',u);if(a){a.screamHits++;a.screamDamage+=Math.min(before,5)}}message(`ビビリーヌ「ひえー！」警報！ ${allies.length}人を強化`);u.act='警報発動'}else{if(a&&u.alarmCooldownSeen!==detected.id)a.alarmBlocked.cooldown++;u.alarmCooldownSeen=detected.id;u.act='再発動待ち'}moveUnit(u,home(u),k.move);if(u.pos!==home(u))u.act='逃走中'}else{u.targetId=null;const outside=S.enemies.find(e=>e.hp>0&&!(u.alarmOutsideSeen||[]).includes(e.id));if(outside){u.alarmOutsideSeen??=[];u.alarmOutsideSeen.push(outside.id);if(a)a.alarmBlocked.outside++}u.act=u.alarm>0?'再発動待ち':'警報待機中';moveUnit(u,home(u),k.move)}}
else if(u.kind==='pika'){repairStep(u,dt);if(!u.repairTarget&&threat&&dist(u.pos,threat.pos)<=1&&u.attack<=0){damage(threat,k.atk,'resident',u);u.attack=k.interval;let st=residentStat(u);if(st)st.attacks++}}
else if(u.kind==='mie'){beginMieLure(u);const show=isShowoff(u),st=residentStat(u);if(show&&!u.showoff){if(st)st.showoffs++;message('ミエッパが見栄状態に！');addFx('alert',u.pos,.4)}u.showoff=show;if(threat){let d=dist(u.pos,threat.pos);if(d<=1){u.act=show?'見栄状態':'通常攻撃';if(u.attack<=0){let n=show?9:4,before=threat.hp;damage(threat,n,'resident',u);if(st){st.attacks++;if(show)st.showoffDamage+=Math.min(n,before)}u.attack=k.interval}}else{u.act=show?'見栄状態・追跡中':'追跡中';moveUnit(u,threat.pos,k.move)}}else{const prior=u.pos;moveUnit(u,home(u),k.move);u.act=u.pos!==prior?'巡回中':show?'見栄状態':'通常'}if(u.lureTargetId!=null)u.act='敵を誘導中';else if(u.lureFlashUntil>S.time)u.act='誘導成功';else if(u.lureReady>S.time&&!threat)u.act='再発動待ち'}
else if(u.kind==='mayo'){u.sporeCool=Math.max(0,(u.sporeCool||0)-dt);patrolStep(u);let targets=S.enemies.filter(e=>e.hp>0&&dist(u.pos,e.pos)<=1);if(targets.length&&u.sporeCool<=0){u.sporeCool=6;let st=residentStat(u);if(st)st.spores++;sfx('spore');for(const e of targets){e.slowUntil=Math.max(e.slowUntil||0,S.time+3);applyPoison(e,u.id);if(st&&!st.slowedIds.includes(e.id))st.slowedIds.push(e.id)}u.act='胞子発動';addFx('alert',u.pos,.5);message(`マヨイモの胞子！ ${targets.length}人を減速`)}else if(targets.length)u.act='再発動待ち'}
else{u.targetId=null;dosStep(u,dt)}
}
for(let e of S.enemies){if(e.hp<=0)continue;let k=ENEMIES[e.kind];enemyEffects(e,dt);let buffs=enemyBonuses(e);e.attack=Math.max(0,e.attack-dt);e.moves-=dt;if(e.freezeUntil>S.time)continue;let adjacent=S.units.filter(u=>u.hp>0&&dist(u.pos,e.pos)<=1).sort((a,b)=>a.hp-b.hp||a.id-b.id)[0];if(adjacent){if(e.attack<=0){damage(adjacent,k.atk*buffs.chief,'enemy',e);e.attack=k.interval/buffs.attack;signal(e.pos,3,'戦闘')}continue}if(e.pos===OFFICE){markArrival(e);continue}
  if(e.disarm>0){e.disarm-=dt;if(e.disarm<=0){if(e.kind==='d')gondaDestroy(e,e.target);e.target=null}continue}
  if(e.kind==='d'){let target=Object.keys(S.equip).map(Number).find(p=>S.equip[p].kind!=='spike'&&radius(e.pos,p,1)&&!S.equip[p].disabled);if(target!=null){e.disarm=1.8;e.target=target;e.moves=.1;message('権田が設備の破壊作業を開始！');continue}}
  if(e.moves<=0){let n=nextEnemyMove(e);if(n!==e.pos&&walkable(S.tiles[n])&&near(e.pos).includes(n)){e.pos=n;let w=enemyStat(e);if(w)w.steps++;if(e.lure)e.lure.steps++;if(n===OFFICE)markArrival(e);const spike=e.kind==='d'&&S.equip[n]?.kind==='spike'&&!S.equip[n].disabled;equipmentOnEnter(e,n);if(spike&&e.hp>0)gondaDestroy(e,n,true);if(e.hp>0&&e.lure&&e.pos===e.lure.door)completeMieLure(e);e.moves=k.move/(buffs.speed*effectiveSlow(e))}}
}
naturalRestTick(dt);
lunchboxTick();
for(let e of S.enemies)if(e.hp>0&&e.pos===OFFICE&&!(e.freezeUntil>S.time)){let w=enemyStat(e);if(w)w.workTime+=dt}
for(let e of S.enemies)if(e.hp>0&&e.pos===OFFICE&&!(e.freezeUntil>S.time)){const b=enemyBonuses(e);S.progress=Math.min(100,S.progress+dt*10*b.work*(e.kind==='t'?1.5:1))}
if(S.progress>=100){finish(false);return}if(S.spawned===S.queue.length&&S.enemies.every(e=>e.hp<=0)){finish(true)}}
function naturalRestTick(dt){if(S.phase!=='battle')return;for(const u of S.units){const room=S.rooms.find(r=>r.id===u.room),safe=u.hp>0&&room?.cells.includes(u.pos)&&!S.enemies.some(e=>e.hp>0&&dist(e.pos,u.pos)<=1);if(!safe){if((u.restIdle||0)>0){const st=residentStat(u);if(st)st.restStops++}u.restIdle=0;u.restHealClock=0;continue}u.restIdle=(u.restIdle||0)+dt;if(u.restIdle<3-1e-8)continue;const st=residentStat(u);if(st)st.restSeconds+=dt;if(u.hp>=TYPES[u.kind].hp){u.restHealClock=0;continue}u.restHealClock=(u.restHealClock||0)+dt;while(u.restHealClock>=2-1e-8&&u.hp<TYPES[u.kind].hp){u.restHealClock-=2;const before=u.hp;u.hp=Math.min(TYPES[u.kind].hp,u.hp+1);if(u.hp>before){u.restFlashUntil=S.time+.8;if(st){st.naturalHeals++;st.naturalHealedHp+=u.hp-before}}}}}
function moveUnit(u,target,speed){if(u.moves>0||u.pos===target)return;let path=bfs(u.pos,target);if(path?.length>1){u.pos=path[1];u.moves=speed}}
function finish(won){for(const e of S.enemies)if(e.lure)cancelMieLure(e);S.phase='result';S.result=won?'win':'lose';S.paused=false;bgm(won?'win':'lose');moguruSay(won?'やった！ 今日も守れました！':'そ、そんなぁ……');if(won){let n=STAGE_DATA[S.wave].bonus;if(!S.rewardedStages.includes(S.wave)){S.money+=n;S.earned+=n;S.bonusEarned=n;S.rewardedStages.push(S.wave)}message(`防衛成功！ 管理費+${S.bonusEarned}`);if(S.wave===14)message('全15話クリア！ わけあり荘は守られた！')}else message('管理室の契約書が危ない！防衛失敗');let report=makeReport(won);report.previous=comparisonPrevious&&comparisonPrevious.wave===S.wave?compactComparison(comparisonPrevious):null;lastReport=clone(report);reportHistory.push(clone(report));comparisonPrevious=null;render();renderTools();showResult();if(won&&S.wave===14&&typeof StoryUI!=='undefined')StoryUI.showEnding(showGameTitle)}
function showResult(){let won=S.result==='win',complete=won&&S.wave===14;let actions=[['📊 戦闘分析',()=>showAnalysis(lastReport)],['同じ配置でもう一度',retrySame],['配置を変更して再挑戦',retryEdit]];if(won)actions.push(complete?['タイトルへ戻る',showGameTitle]:['次の侵攻へ',next]);else actions.push(['タイトルへ戻る',showGameTitle]);const finalText=`<h2>立ち退きません！</h2><p>わけあり荘は、今日も無事です。</p><p>住人たちは、相変わらず大家の言うことを聞きません。</p><p>でも、ここがみんなの帰る場所なのです。</p><p>全15ステージクリア／最終管理費 ${S.money}<br>総撃退数 ${S.totalKills+S.kills}／総防衛回数 ${S.totalDefenses+1}</p><p>住人別の活躍：${lastReport?.residents.map(u=>`${u.name}（与ダメ${u.dealt}）`).join('、')||'なし'}</p>`;showModal(complete?'🎉 全15話クリア！':won?'🎊 防衛成功！':'📑 立ち退き作業完了…',complete?finalText:`<p>${won?'業者を撃退！ 次の侵攻に備えて改築しよう。':'残念！ 管理室の作業ゲージが100%になりました。'}</p><p>撃退：<b>${S.kills}人</b> ／ 戦闘不能の住人：<b>${S.fallen.size}人</b><br>獲得管理費：<b>${S.earned}</b></p>`,actions)}
function next(){S.totalKills+=S.kills;S.totalDefenses++;S.wave++;S.phase='build';S.moveSource=null;equipMoveSource=null;pendingSign=null;prepare();checkpoint=clone(S);comparisonPrevious=null;hideModal();bgm('build');message('改築フェーズ。住人のHP・設備を復旧しました');moguruSay(STAGE_DATA[S.wave].warning);renderTools();render();if(typeof StoryUI!=='undefined')StoryUI.showChapter(S.wave)}
function retryEdit(){if(!battleSnapshot)return;comparisonPrevious=lastReport&&lastReport.wave===S.wave?clone(lastReport):null;S=clone(battleSnapshot);S.phase='build';S.paused=false;S.moveSource=null;equipMoveSource=null;pendingSign=null;hideModal();bgm('build');message('侵攻直前の配置に復元しました。改築して再挑戦！');render();renderTools()}
function retrySame(){retryEdit();start()}
function retry(){retryEdit()}
function reset(){S=initial();checkpoint=clone(S);mode='dig';selected=null;S.moveSource=null;equipMoveSource=null;pendingSign=null;hideModal();bgm('build');message('地下生活の始まり！');moguruSay(STAGE_DATA[0].warning);render();if(typeof StoryUI!=='undefined'){StoryUI.showChapter(0,()=>{syncGuide();maybeOpenFirstGuide()});syncGuide()}else{showTutorial();maybeOpenFirstGuide()}}
function showModal(title,body,actions){$('modalTitle').textContent=title;$('modalBody').innerHTML=body;let target=$('modalActions');target.innerHTML='';actions.forEach(([label,fn])=>{let b=document.createElement('button');b.textContent=label;b.className='primary';b.onclick=()=>{sfx('ui_click');fn?.()};target.append(b)});$('modal').classList.remove('hidden');syncGuide()}
function hideModal(){$('modal').classList.add('hidden');$('modal').classList.remove('wake-title-screen');const shell=document.querySelector?.('.app-shell');if(shell){shell.inert=false;shell.removeAttribute?.('aria-hidden')}syncGuide()}
function showTutorial(){showModal('🏠 新米大家マメ田モグルの手引き','<p>まごころ再開発株式会社から立ち退き通知！ でも、ここはみんなのおうちです。全15話を守り抜こう！</p><ol><li>最初は通路がないよ。岩盤を避けて入口と管理室をつなごう。</li><li>初期管理費は150。掘削は1マス5、住人入居には20〜45必要です。</li><li>「住まい」で住人を選び、必要な広さの空き床の左上を押して部屋ごと配置（ドスンガは横5×縦4マス）。</li><li>新住人は第6話・第9話・第12話から順に解放。</li><li>通路に罠・騒音装置を配置。</li><li>「立ち退き業者を迎える」で自動戦闘！ 倒した業者の忘れ物を管理費に換えます。</li><li>防衛成功では追加報酬。住人は命令できないけど、習性を利用できるよ。</li></ol><p>最初から3つの住まい向け床があります。住人を選んで配置しよう。</p>',[['さあ、掘ろう！',hideModal]])}
function inspectBase(){if(selected==null)return 'マスを選択すると詳細が表示されます。';let p=selected,t=S.tiles[p],r=roomAt(p),eq=S.equip[p],u=S.units.find(u=>u.id===selectedResident)||S.units.find(u=>u.pos===p),e=S.enemies.find(v=>v.pos===p&&v.hp>0);let v=`<b>位置 (${xy(p)[0]+1}, ${xy(p)[1]+1})</b><br>地形：${({wall:'壁',bedrock:'掘れない岩盤',floor:'床',room:'部屋',entry:'入口',office:'管理室'})[r?'room':t]}`;if(r)v+=`<br>部屋 #${r.id}：${S.units.find(a=>a.room===r.id)?'入居済':'空室'}`;if(eq)v+=`<br>設備：${eq.kind==='spike'?'トゲ罠':'騒音装置'}${eq.disabled?'（解除中）':''}`;if(u){let k=TYPES[u.kind],base=u.kind==='pak'?6:u.kind==='bibi'?k.range:2,activity=u.kind==='pak'?6:0;v+=`<hr><b>${k.icon} ${k.name}</b> HP ${Math.ceil(u.hp)}/${k.hp}<br>自室：#${u.room} ／ 通路距離による索敵：${base}マス${u.kind==='bibi'?'（警報中は最大7）':''}<br>通常活動範囲：自室から${activity}マス<br>移動間隔：${k.move}秒/マス<br>習性：${k.desc}<br>弱点：${u.kind==='pak'?'満腹で昼寝':u.kind==='bibi'?'低火力': '起床準備が必要'}<br><small>索敵・移動判定は壁で遮られる通路距離。${u.kind==='dos'?'戦闘以外の音にも反応（通常4マス以内）。':''}</small>`;if(S.phase==='battle')v+=`<br>状態：${u.act}${u.targetId?`／対象：${enemyStat(S.enemies.find(e=>e.id===u.targetId))?.name||'業者'}`:''}${u.sleep>0?`<br>睡眠残り：${fmt(u.sleep)}秒`:''}${u.awake>0?`<br>起床準備：${fmt(u.awake)}秒`:''}${S.alarm>0?`<br>全体警報：${fmt(S.alarm)}秒`:''}${u.wakeReason?`<br>覚醒理由：${u.wakeReason}`:''}`}if(e)v+=`<hr>${ENEMIES[e.kind].name} HP ${Math.ceil(e.hp)}/${ENEMIES[e.kind].hp}`;return v}
function inspect(){const base=inspectBase(),u=S.units.find(v=>v.id===selectedResident)||S.units.find(v=>v.pos===selected);if(!u)return base;const k=TYPES[u.kind];const special=u.kind==='bibi'?`警報：${u.hp<=0?'戦闘不能':u.act}。${u.lastDetectedAt!=null&&S.time-u.lastDetectedAt<.5?'敵を発見。':''}検知は自室から通路距離${k.range}マス、支援は現在位置から6マス、再発動まで${fmt(u.alarm||0)}秒。`:u.kind==='pika'?`設備修理：${u.repairs||0}/2回、修理時間6秒。権田が壊した設備のみ対象。`:u.kind==='mie'?`見栄状態：${isShowoff(u)?'有効（攻撃力9）':'無効（攻撃力4）'}。通路距離3以内の起きた仲間が条件。<br>自慢の部屋：${u.hp<=0?'戦闘不能':u.act}／再発動まで${fmt(Math.max(0,(u.lureReady||0)-S.time))}秒／対象は通路距離4以内の業者（最大5秒・入口で10ダメージ）。`:u.kind==='mayo'?`巡回：右→直進→左→後退。胞子の再発動まで${fmt(u.sporeCool||0)}秒。`:'';return base+`<br>必要スペース：${k.size.join('×')}マス／入居費用：${k.cost}<br>解放：第${k.unlock}話／活動範囲：${k.range}マス<br>${special}`;}
function render(){if((mode!=='fake_sign'&&!pendingSign?.moveFrom)||S.phase!=='build')pendingSign=null;if(S.phase!=='build'){S.moveSource=null;equipMoveSource=null}if(equipMoveSource!=null&&!S.equip[equipMoveSource])equipMoveSource=null;$('map').dataset.phase=S.phase;let tiles=$('map').children;if(!tiles.length){for(let p=0;p<W*H;p++){let b=document.createElement('div');b.className='tile';b.onclick=()=>doTile(p);b.oncontextmenu=e=>{if(S.phase==='build'&&(S.moveSource!=null||equipMoveSource!=null||pendingSign)){e.preventDefault();S.moveSource=null;equipMoveSource=null;pendingSign=null;sfx('ui_click');message('移動をキャンセルしました');renderTools();render()}};b.onmouseenter=()=>{if(S.phase==='build'&&(TYPES[mode]||EQUIPMENT[mode]||S.moveSource!=null||equipMoveSource!=null)){hoverPos=p;render()}};b.onmouseleave=()=>{if(hoverPos===p){hoverPos=null;render()}};$('map').append(b)}tiles=$('map').children}
const movingUnit=S.phase==='build'&&S.moveSource!=null?S.units.find(u=>u.id===S.moveSource):null;
const movingUnitRoom=movingUnit?S.rooms.find(r=>r.id===movingUnit.room):null;
const movingUnitCells=new Set(movingUnitRoom?.cells||[]);
const movingEq=S.phase==='build'&&equipMoveSource!=null?S.equip[equipMoveSource]:null;
const activeResidentKind=S.phase==='build'?(movingUnit?.kind||(TYPES[mode]?mode:null)):null;
const activeEquipKind=S.phase==='build'?(movingEq?.kind||(EQUIPMENT[mode]?mode:null)):null;
const activeEquipFrom=movingEq?equipMoveSource:null;
const routeData=S.phase==='build'&&(showRoute||movingEq)?forecastRoutes():null,routeSet=new Set(routeData?.visits.keys()||[]),signPredicted=pendingSign?.dir!=null&&S.phase==='build'?forecastSignRoute(pendingSign.pos,pendingSign.dir):null,signOptions=pendingSign&&S.phase==='build'?signDirectionOptions(pendingSign.pos):[];
if($('routeInfo'))$('routeInfo').textContent=signPredicted?'予想経路：水色＝通常／オレンジ＝看板誘導後（戦闘・案内・罠で変化します）':showRoute?'予想経路（6業者AIの地形上の予測。戦闘・案内・罠で変化します）':'';
const focusUnit=S.units.find(u=>u.id===selectedResident&&u.hp>0),focusHome=focusUnit?home(focusUnit):null;
const sense=S.phase==='build'&&focusUnit?reachableWithin(focusHome,focusUnit.kind==='pak'?6:TYPES[focusUnit.kind].range):new Set;
const activity=S.phase==='build'&&focusUnit?reachableWithin(focusHome,TYPES[focusUnit.kind].range):new Set;
const preview=S.phase==='build'&&hoverPos!=null&&activeResidentKind?placementCheck(hoverPos,activeResidentKind,movingUnitRoom?.id):null,previewCells=new Set(preview?.cells||[]);
const equipPreview=S.phase==='build'&&Boolean(activeEquipKind),candidate=hoverPos!=null?hoverPos:selected,canPlace=equipPreview&&candidate!=null?equipmentPlacementCheck(candidate,activeEquipKind,activeEquipFrom):null;
const effectRange=equipPreview&&canPlace?.ok?effectFootprint(candidate,activeEquipKind):new Set;
const lunchboxTargets=activeEquipKind==='lunchbox'&&canPlace?.ok?new Set(S.units.filter(u=>u.hp>0&&effectRange.has(u.pos)).map(u=>u.pos)):new Set;
const residentRange=preview&&hoverPos!=null?residentFootprints(hoverPos,activeResidentKind):null;
const miePlacedDoor=S.phase==='build'&&focusUnit?.kind==='mie'?mieEntrance(S.rooms.find(r=>r.id===focusUnit.room)?.cells):null;
const miePlacedRange=miePlacedDoor!=null?miePreviewFootprint(S.rooms.find(r=>r.id===focusUnit.room)?.cells).range:new Set;
const overlapAlarm=activeResidentKind==='bibi'&&residentRange&&routeSet.size?new Set([...residentRange.search].filter(p=>routeSet.has(p))):new Set;
const occupants=new Map;for(let u of S.units)if(u.hp>0){let arr=occupants.get(u.pos)||[];arr.push({kind:u.kind,icon:TYPES[u.kind].icon,hp:u.hp/TYPES[u.kind].hp,status:u.kind==='mie'&&u.showoff?'✨':u.kind==='mayo'&&u.act==='胞子発動'?'🍄':u.act.includes('逃走')?'❗':'',sleeping:S.phase==='battle'&&((u.kind==='pak'&&u.sleep>0)||(u.kind==='dos'&&u.awake<=0&&u.active<=0))});occupants.set(u.pos,arr)}for(let e of S.enemies)if(e.hp>0){let arr=occupants.get(e.pos)||[];const buffs=enemyBonuses(e);arr.push({kind:e.kind,icon:ENEMIES[e.kind].icon,hp:e.hp/ENEMIES[e.kind].hp,status:e.slowUntil>S.time?'🍄':buffs.speed>1?'⚡':buffs.attack>1?'📋':buffs.chief>1?'★':'',enemy:true});occupants.set(e.pos,arr)}
const effectsByPos=new Map;for(let f of S.fx){let arr=effectsByPos.get(f.pos)||[];arr.push(f);effectsByPos.set(f.pos,arr)}
for(let p=0;p<W*H;p++){
let tile=tiles[p],t=S.tiles[p],r=roomAt(p),o=occupants.get(p),eq=S.equip[p],fx=effectsByPos.get(p)||[],validEquip=equipPreview?equipmentPlacementCheck(p,activeEquipKind,activeEquipFrom).ok:false;
const isMoveSourceTile=(movingUnit&&movingUnitCells.has(p))||(equipMoveSource===p);
const rangeClass=residentRange?[residentRange.activity.has(p)?' range-activity':'',residentRange.search.has(p)?' range-search':'',residentRange.attack.has(p)?' range-attack':'',residentRange.support.has(p)?' range-support':''].join(''):'';
tile.className=`tile ${r?'room':t}${selected===p?' selected':''}${isMoveSourceTile?' move-source-tile':''}${routeSet.has(p)?' predicted-path':''}${routeData?.visits.get(p)>=3?' route-high':''}${routeData?.choices.get(p)?.size>1?' route-branch':''}${overlapAlarm.has(p)?' alarm-route-overlap':''}${sense.has(p)?' search-area':''}${activity.has(p)?' activity-area':''}${focusUnit?.pos===p?' selected-resident':''}${previewCells.has(p)?` placement-preview preview-${preview.color}`:''}${equipPreview?validEquip?' equip-valid':' equip-invalid':''}${candidate===p&&equipPreview?' equip-candidate':''}${effectRange.has(p)?' equip-effect':''}${lunchboxTargets.has(p)?' lunchbox-target':''}${residentRange?.lure.has(p)||miePlacedRange.has(p)?' lure-range':''}${residentRange?.lureDoor===p||miePlacedDoor===p?' lure-entrance':''}${(residentRange?.lure.has(p)||miePlacedRange.has(p))&&routeSet.has(p)?' lure-route-overlap':''}${rangeClass}`;
tile.innerHTML=(eq&&!eq.disabled?`<span class="equipment map-equipment${eq.cool>0?' cooling':''}${eq.kind==='noise'&&eq.pulseUntil>S.time?' pulsing':''}" style="${eq.kind==='noise'&&eq.pulseUntil>S.time?`--pulse:${(eq.pulseUntil-S.time)/.45}`:''}"><img src="assets/traps/trap_${eq.kind}.png" alt="" onerror="this.replaceWith(document.createTextNode('${eq.kind==='spike'?'📌':'🔔'}'))"></span>`:'')+((p===ENTRY||p===OFFICE)?`<span class="terrain-decor"><img src="assets/tiles/tile_${t==='entry'?'entrance':'office'}(1).png" alt="" onerror="this.style.display='none'"></span>`:'')+(o?`<span class="unit">${sprite(o[0].kind,o[0].icon)}</span><span class="hp"><i style="width:${Math.max(0,o[0].hp*100)}%"></i></span>${o[0].status?`<span class="statusicon">${o[0].status}</span>`:''}${o[0].sleeping?`<span class="sleep-effect" style="--float:${Math.sin(S.time*4)*9}%"><img src="assets/effects/effect_sleep.png" alt="" onerror="this.style.display='none'"></span>`:''}${o.length>1?`<span class="many">+${o.length-1}</span>`:''}`:'')+fx.map(f=>{const q=Math.max(0,Math.min(1,(S.time-f.start)/f.duration)),scale=f.kind==='alert'?.55+Math.sin(q*Math.PI)*.75:.6+q*.95,opacity=1-q;return `<span class="map-effect combat-effect ${f.kind}-effect" style="--effect-scale:${scale};--effect-opacity:${opacity}"><img src="assets/effects/effect_${f.kind}.png" alt="" onerror="this.style.display='none'"></span>`}).join('')+(S.phase==='build'&&(equipPreview||residentRange||routeData||miePlacedRange.size)?'<span class="range-preview"></span>':'')+(candidate===p&&equipPreview&&activeEquipKind==='fake_sign'?'<span class="preview-arrow">→</span>':'');
const healUnit=S.units.find(u=>u.pos===p&&u.hp>0&&u.restFlashUntil>S.time);if(healUnit){const plus=document.createElement('span');plus.className='natural-heal-pop';plus.textContent='+1';tile.append(plus)}
if(signPredicted?.visits.has(p))tile.classList.add('sign-predicted-path');
if(pendingSign?.pos===p)tile.classList.add('sign-junction-selected');
const signOption=signOptions.find(a=>a.pos===p);
if(signOption){const button=document.createElement('button');button.type='button';button.className='sign-direction-control';button.textContent=SIGN_ARROWS[signOption.dir];button.title=`${SIGN_DIRECTIONS[signOption.dir]}へ誘導`;button.setAttribute('aria-label',`${SIGN_DIRECTIONS[signOption.dir]}へ誘導`);button.onclick=event=>{event.stopPropagation();confirmSignDirection(signOption.dir)};tile.append(button)}
tile.title=previewCells.has(p)?`${TYPES[activeResidentKind].name} ${TYPES[activeResidentKind].size.join('×')}／${preview.reason}`:equipPreview?`${EQUIPMENT[activeEquipKind].name}：${equipmentPlacementCheck(p,activeEquipKind,activeEquipFrom).reason}${activeEquipKind==='fake_sign'?'（ハカリさん・立花・案内中の敵には無効）':''}`:t==='bedrock'?'掘れない岩盤':`${xy(p)[0]+1},${xy(p)[1]+1}`;
if(eq?.kind==='lunchbox'){const remaining=eq.lunchboxWave===S.wave?Math.max(0,2-(eq.lunchboxUses||0)):2;tile.title=`大家さんの差し入れ箱／残り${remaining}回／最大2回・範囲3マス`;const badge=document.createElement('span');badge.className='lunchbox-count';badge.textContent=`${remaining}/2`;tile.append(badge)}
}
for(let p=0;p<W*H;p++){
  const tile=tiles[p],r=roomAt(p),kind=r&&S.units.find(u=>u.room===r.id)?.kind;
  if(kind&&ROOM_ART[kind]){
    const [w,h]=ROOM_SIZES[kind],i=r.cells.indexOf(p),dx=i%w,dy=Math.floor(i/w);
    tile.style.backgroundImage=`url("${ROOM_ART[kind]}")`;
    tile.style.backgroundSize=`${w*100}% ${h*100}%`;
    tile.style.backgroundPosition=`${w===1?50:dx*100/(w-1)}% ${h===1?50:dy*100/(h-1)}%`;
    tile.style.backgroundRepeat='no-repeat';
  }else{
    tile.style.backgroundImage='';tile.style.backgroundSize='';tile.style.backgroundPosition='';tile.style.backgroundRepeat='';
  }
}
for(const sp of S.spores||[]){const tile=tiles[sp.pos];if(tile&&S.tiles[sp.pos]==='floor'){const mark=document.createElement('span');mark.className='spore-floor';mark.textContent='✧';tile.append(mark)}}
$('phase').textContent={build:'構築フェーズ',battle:S.paused?'一時停止中':'侵攻中',result:S.result==='win'?'防衛成功':'防衛失敗'}[S.phase];$('wave').textContent=`${S.wave+1}`;$('money').textContent=S.money;$('progress').textContent=`${Math.floor(S.progress)}%`;$('progressFill').style.width=`${S.progress}%`;$('inspector').innerHTML=inspect();const stage=STAGE_DATA[S.wave],waveTitle=stage.name,enemyCount=Object.values(stage.composition).reduce((sum,n)=>sum+n,0);$('stageName').textContent=waveTitle;$('forecast').textContent=`業者の人数：${enemyCount}人`;
$('forecastWave').textContent=`第${S.wave+1}話・合計${enemyCount}人`;
const upcomingOrder=['y','g','h','d','k','t'];
$('forecastEnemies').innerHTML=upcomingOrder.filter(kind=>stage.composition[kind]>0).map(kind=>`<div class="forecast-roster-line"><span class="forecast-roster-name">${ENEMIES[kind].name}</span><span class="forecast-roster-count">×${stage.composition[kind]}人</span></div>`).join('');
$('forecastGoal').textContent='';
$('start').disabled=S.phase!=='build';$('pause').disabled=$('speed1').disabled=$('speed2').disabled=S.phase!=='battle';$('pause').innerHTML=S.paused?'▶ 再開':'<img src="assets/icons/icon_pause.png" alt=""> 一時停止';$('speed1').setAttribute('aria-pressed',String(S.speed===1));$('speed2').setAttribute('aria-pressed',String(S.speed===2));updatePanelDescription();document.querySelectorAll('#tools button').forEach(b=>{let active=b.dataset.mode==='route'?showRoute:b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));b.disabled=S.phase!=='build'||b.dataset.comingSoon==='true'});autosave();syncGuide()}
function frame(now){if(!last)last=now;let elapsed=Math.min(.2,(now-last)/1000);last=now;if(sessionActive&&S.phase==='battle'&&!S.paused&&!(typeof StoryUI!=='undefined'&&StoryUI.isOpen())){acc+=elapsed*S.speed;let changed=false;while(acc>=.1&&S.phase==='battle'){step(.1);acc-=.1;changed=true}if(changed)render()}refreshDialogue();requestAnimationFrame(frame)}
document.querySelector('.map-area').append(document.querySelector('.bottom-actions'));S=initial();checkpoint=clone(S);renderTools();$('tabs').onclick=e=>{let b=e.target.closest('button[data-tab]');if(!b)return;sfx('ui_click');activeTab=b.dataset.tab;mode='inspect';S.moveSource=null;equipMoveSource=null;pendingSign=null;hoverPos=null;renderTools();render()};$('tools').onclick=e=>{let b=e.target.closest('button[data-mode]');if(!b||S.phase!=='build'||b.disabled)return;sfx('ui_click');let key=b.dataset.mode;if(key==='roominfo'){showRoomInfo();return}mode=key;S.moveSource=null;equipMoveSource=null;pendingSign=null;hoverPos=null;if(EQUIPMENT[key])showRoute=true;renderTools();render();if(TYPES[key]&&residentCount(key)>=TYPES[key].limit)message(`${TYPES[key].name}は配置済みです。同じ種類は追加できません。`)};$('routeToggle').onclick=()=>{if(S.phase!=='build')return;sfx('ui_click');showRoute=!showRoute;renderTools();render()};$('selectionInspect').onclick=()=>{sfx('ui_click');showSelectionInfo()};$('start').onclick=start;$('pause').onclick=()=>{if(S.phase!=='battle')return;sfx('ui_click');S.paused=!S.paused;bgmPause(S.paused);render()};$('speed1').onclick=()=>{if(S.phase!=='battle')return;sfx('ui_click');S.speed=1;render()};$('speed2').onclick=()=>{if(S.phase!=='battle')return;sfx('ui_click');S.speed=2;render()};$('help').onclick=()=>{sfx('ui_click');showTutorial()};if(typeof StoryUI!=='undefined'){const replay=document.createElement('button');replay.type='button';replay.id='storyReplay';replay.textContent='📖 物語を振り返る';replay.onclick=()=>{sfx('ui_click');StoryUI.openArchive(S.wave)};document.querySelector('.bottom-actions').append(replay)}message('ようこそ、わけあり荘へ！');moguruSay(STAGE_DATA[0].warning);render();if(typeof StoryUI!=='undefined')StoryUI.onSessionChange(()=>autosave(true));showGameTitle();requestAnimationFrame(frame);
if(typeof document.addEventListener==='function')document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sessionActive&&S.phase==='build'&&(S.moveSource!=null||equipMoveSource!=null||pendingSign)&&$('modal').classList.contains('hidden')&&!(typeof StoryUI!=='undefined'&&StoryUI.isOpen())&&!(typeof WakeariGuide!=='undefined'&&WakeariGuide.isOpen())){S.moveSource=null;equipMoveSource=null;pendingSign=null;sfx('ui_click');message('移動をキャンセルしました');renderTools();render()}});
if(typeof window!=='undefined'){window.addEventListener('pagehide',()=>autosave(true));window.addEventListener('message',e=>{if(e?.data?.type==='wakeari-flush-save')autosave(true)})}
if(typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(document.hidden){if(sessionActive&&S.phase==='battle'&&!S.paused){S.paused=true;bgmPause(true);render()}autosave(true)}else{last=0}});
if(typeof StoryUI!=='undefined'&&$('storyReplay'))document.querySelector('.controls-inner').append($('storyReplay'));
})();
