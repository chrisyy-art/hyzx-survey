import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export const responses=sqliteTable("responses",{
 id:text("id").primaryKey(),survey:text("survey").notNull(),answers:text("answers").notNull(),createdAt:integer("created_at").notNull()
},t=>[index("responses_survey_created").on(t.survey,t.createdAt)]);
export const surveySettings=sqliteTable("survey_settings",{slug:text("slug").primaryKey(),closed:integer("closed",{mode:"boolean"}).notNull().default(false)});
