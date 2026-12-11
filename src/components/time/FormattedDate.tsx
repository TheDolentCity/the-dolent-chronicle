export function FormattedDate({
	date,
	className,
}: {
	date: Date;
	className?: string | null;
}) {
	console.log(date);
	const dateTime = date.toISOString();
	const localDateTime = date.toLocaleDateString("en-us", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});

	return (
		<time dateTime={dateTime} className={`tabular-nums truncate ${className}`}>
			{localDateTime}
		</time>
	);
}
