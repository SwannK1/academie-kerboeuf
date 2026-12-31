"use client";
import {getSubject, findNotion, isTeachLevel, type ResourceLevel} from "@/lib/workspace/curriculum";
import {useTeach, sessionTitle} from "@/lib/workspace/teach";
import {useSearchParams} from "next/navigation";
import {initialCatalogue} from "@/lib/resources/library";
import {LibraryResults} from "./ResourceLibrary";

/** Only requests tied to a lesson need the curriculum and local timetable. */
export function SessionResources({level,notionId,sessionId}:{level:ResourceLevel|null;notionId:string|null;sessionId:string|null}){
 const teach=useTeach();
 const found=notionId&&isTeachLevel(level)?findNotion(level,notionId):null;
 const slot=teach?.sessions.find(s=>s.id===sessionId);
 const params=useSearchParams();
 return <LibraryResults initial={initialCatalogue()} params={params}
  notion={found?{label:found.label,domainLabel:found.domainLabel,subject:getSubject(found.subjectId).resourceSubject}:null}
  session={slot?{date:slot.date,id:slot.id,title:sessionTitle(slot)}:null}/>;
}
