import {notFound} from "next/navigation";
import {findSurvey} from "../../../lib/surveys";
import {getDb} from "../../../db";
import {surveySettings} from "../../../db/schema";
import {eq} from "drizzle-orm";
import SurveyForm from "./survey-form";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const survey=findSurvey(slug);if(!survey)notFound();let closed=false;try{const settings=await getDb().select().from(surveySettings).where(eq(surveySettings.slug,slug));closed=!!settings[0]?.closed}catch{}return <SurveyForm survey={survey} closed={closed}/>}
