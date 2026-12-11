import { createSupabaseClient } from "@/lib/supabase";
import type { Database } from "@/types/database.types";
import type { AstroCookies } from "astro";

type CommentRow = Database["public"]["Tables"]["comments"]["Row"];
type UserRow = Database["public"]["Tables"]["users"]["Row"];

export interface Comment extends Pick<
	CommentRow,
	"id" | "root_id" | "parent_id" | "post" | "body" | "created_at" | "deleted_at"
> {
	user: Pick<UserRow, "id" | "full_name" | "avatar_url"> | null;
	depth: number | null;
}

export async function getComments(
	request: Request,
	cookies: AstroCookies,
	post: string,
): Promise<
	{ error: string; comments: null } | { error: null; comments: Comment[] }
> {
	const supabase = createSupabaseClient(request, cookies);
	const query = supabase
		.from("comments")
		.select(
			`
      id,
      root_id,
      parent_id,
      post,
      body,
      created_at,
      deleted_at,
      user:users (
        id,
        full_name,
        avatar_url
      )
    `,
		)
		.eq("post", post)
		.is("deleted_at", null) // Optional: filters out soft-deleted comments
		.order("created_at", { ascending: true });

	// Execute the query and verify the result
	const { data: comments, error } = await query;
	console.log(JSON.stringify(comments, null, 2));

	if (error || !comments) {
		const message = `ERROR[${error.code}]: ${error.message}`;
		console.error(message);
		return { error: message, comments: null };
	}

	const mapped = comments.map((c) => ({
		id: c.id,
		root_id: c.root_id,
		parent_id: c.parent_id,
		post: c.post,
		body: c.body,
		created_at: c.created_at,
		deleted_at: c.deleted_at,
		user: c.user,
		depth: 0,
	}));
	const ordered = hierarchicalOrder(mapped);
	console.log("Flattened");
	console.log(JSON.stringify(ordered, null, 2));

	return {
		error: null,
		comments: ordered,
	};
}

// Traverses depth first from root, resulting in a flat list structured like the tree. ex:
// Comments in a list like:
// [A, B, B1, A1, A2, A1A, A1B]
// becomes...
// [A, A1, A1A, A1B, A2, B, B1]
// aka
// |- Comment A
// |---> Reply A1
// |-----> Reply A1A
// |-----> Reply A1B
// |---> Reply A2
// |- Comment B
// |---> Reply B1
export function hierarchicalOrder(
	comments: Comment[],
	sort: (a: Comment, b: Comment) => number = (a, b) =>
		new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
) {
	// Group all comments by their parent_id
	const childrenMap = new Map<number | null, Comment[]>();
	for (const comment of comments) {
		const parentId = comment.parent_id ?? null;
		if (!childrenMap.has(parentId)) {
			childrenMap.set(parentId, []);
		}
		childrenMap.get(parentId)!.push(comment);
	}

	// Sort each sibling group independently
	for (const siblings of childrenMap.values()) {
		siblings.sort(sort);
	}

	// Depth-first traversal to create flat list
	const result: Comment[] = [];
	function traverse(parentId: number | null, currentDepth: number) {
		const children = childrenMap.get(parentId);
		if (!children) return;

		for (const child of children) {
			child.depth = currentDepth;
			result.push({ ...child });
			traverse(child.id, currentDepth + 1);
		}
	}

	traverse(null, 0);
	return result;
}
