const test=require("node:test");
const assert=require("node:assert/strict");
const catalog=require("./skill-reference.js");

test("同名素材、初期案、ゲーム画像、共通候補と未作成を区別する",()=>{
 const skills=["氷","火","風","水","音","雷"].map(名前=>({名前}));
 skills[3].アニメ="#VALUE!";
 skills[4].詳細="攻撃手段:吐息";
 skills[5].アニメ="放電";
 const records=[{name:"氷",draft:true,refined:true},{name:"火",draft:true},
  {name:"水",variant:"sustain"}];
 const rows=catalog(skills,records,{"風":["風.webp"]});
 assert.deepEqual(rows.map(x=>x.state),["制作側あり","初期案","画像あり","未作成","共通候補","指定あり"]);
 assert.equal(rows[4].method,"吐息");
});
test("同名の複数候補を誤って自動選択しない。JSON単体でも照合する",()=>{
 const r=catalog([{名前:"炎",ルビ:"フレア"}],[{name:"炎",id:"abc"},{name:"炎",id:"def"}])[0];
 assert.equal(r.state,"要確認");
 assert.equal(r.noImages,true);
 assert.ok(r.search.includes("フレア")&&r.search.includes("abc"));
});
