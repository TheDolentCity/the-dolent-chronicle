// import { foreignKey, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

// export const commentsTable = pgTable("comments", {
// 	id: serial("id").primaryKey(),
// 	parent_id: serial("id"),
// 	user_id: foreignKey(),
// 	post_slug: text("post_slug").notNull(),
// 	body: text("body").notNull(),
// 	created_at: timestamp("created_at").defaultNow(),
// 	deleted_at: timestamp("deleted_at"),
// });
