/**
 * WordPress Dependencies
 */
import { __ } from '@wordpress/i18n';
import { tag, link, check } from '@wordpress/icons';
import { Button, Icon } from '@wordpress/components';
import { decodeEntities } from '@wordpress/html-entities';
import { useEntityRecords } from '@wordpress/core-data';
import { useCopyToClipboard } from '@wordpress/compose';
import { useState, useEffect } from '@wordpress/element';
import { speak } from '@wordpress/a11y';

/**
 * Button that copies the article link to the clipboard and confirms it.
 *
 * @param {Object} props
 * @param {string} props.url The URL to copy.
 */
const CopyLinkButton = ({ url }) => {
	const [copied, setCopied] = useState(false);

	const ref = useCopyToClipboard(url, () => {
		setCopied(true);
		speak(__('Link copied to clipboard', 'rkv-guide'));
	});

	// Return to the default label after a moment.
	useEffect(() => {
		if (!copied) {
			return undefined;
		}

		const timeout = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(timeout);
	}, [copied]);

	return (
		<Button
			ref={ref}
			variant="link"
			className={copied ? 'copy-link is-copied' : 'copy-link'}
			icon={copied ? check : link}
			label={__('Copy link to this article', 'rkv-guide')}
			showTooltip={false}
		>
			{copied ? __('Link copied!', 'rkv-guide') : __('Copy link', 'rkv-guide')}
		</Button>
	);
};

export const AdminArticle = ({ currentPost }) => {
	const { hasResolved: termsHaveResolved, records: typeTerms } = useEntityRecords(
		'taxonomy',
		'guide-type',
		{
			per_page: -1,
		},
	);

	if (!currentPost > 0) {
		return <div className="single"></div>;
	}

	return (
		<div className="single">
			<h1 className="article-title">{decodeEntities(currentPost.title.rendered)}</h1>
			<div className="article-meta">
				{currentPost.link && <CopyLinkButton url={currentPost.link} />}
				{termsHaveResolved && (
					<ul className="guide-type-terms">
						{currentPost['guide-type'].map((typeID) => {
							return (
								<li key={typeID}>
									<Icon icon={tag} />
									{typeTerms.find((term) => term.id === typeID).name}
								</li>
							);
						})}
					</ul>
				)}
			</div>
			<div
				dangerouslySetInnerHTML={{
					__html: currentPost.content.rendered.trim(),
				}}
				className="single-content"
			></div>
		</div>
	);
};
