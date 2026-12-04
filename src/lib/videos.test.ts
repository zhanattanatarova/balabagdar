import {describe,it,expect} from "vitest";
import {instagramVideoUrl} from "./instagram";
import {selectPublicVideos,type Video} from "./videos";
const row = (id:string,extra:Partial<Video>={}):Video => ({id,instagram_url:`https://instagram.com/reel/${id}/`,cover_url:null,title:null,center_id:null,city:"Актау",is_published:true,sort_order:0,created_at:"2026-12-04T07:00:00Z",...extra});
describe("Instagram videos",()=>{
 it("only accepts real HTTPS Instagram reel/post links",()=>{expect(instagramVideoUrl("https://www.instagram.com/p/ABC_123/?igsh=abc")).toBeTruthy(); for(const url of ["javascript:alert(1)","https://instagram.com.evil.test/reel/abc/","https://evil.test/reel/abc/","https://instagram.com/balahub_aktau","http://instagram.com/reel/abc/"])expect(instagramVideoUrl(url)).toBeNull();});
 it("shows only published videos of the selected city",()=>{expect(selectPublicVideos([row("a"),row("b",{city:"Алматы"}),row("c",{is_published:false})],{city:"Актау"}).map(r=>r.id)).toEqual(["a"]);});
 it("orders by sort_order then newest date and limits the strip to six",()=>{const rows=Array.from({length:8},(_,i)=>row(String(i),{created_at:`2026-12-0${i+1}T07:00:00Z`})); rows.push(row("first",{sort_order:-1})); expect(selectPublicVideos(rows,{city:"Актау"}).map(r=>r.id)).toEqual(["first","7","6","5","4","3"]);});
 it("center strip includes only its own published videos",()=>{expect(selectPublicVideos([row("a",{center_id:"center"}),row("b",{center_id:"other"}),row("c",{center_id:"center",is_published:false})],{centerId:"center"}).map(r=>r.id)).toEqual(["a"]);});
});
