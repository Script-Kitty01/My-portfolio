import type { NormalizedMomentsConfig, ResolvedMomentsChannel } from '@lib/config/moments';

function encodePathSegments(path: string): string {
  return path
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export function momentsPath(config: NormalizedMomentsConfig, suffix = ''): string {
  const prefix = encodePathSegments(config.path);
  const normalizedSuffix = suffix.replace(/^\/+/, '');
  return normalizedSuffix ? `/${prefix}/${normalizedSuffix}` : `/${prefix}`;
}

export function channelPath(config: NormalizedMomentsConfig, channel: ResolvedMomentsChannel): string {
  return momentsPath(config, encodeURIComponent(channel.slug));
}

export function messagePath(config: NormalizedMomentsConfig, channel: ResolvedMomentsChannel, messageId: string): string {
  return `${channelPath(config, channel)}/${encodeURIComponent(messageId)}`;
}

export function rssPath(config: NormalizedMomentsConfig, channel?: ResolvedMomentsChannel): string {
  return channel ? `${channelPath(config, channel)}/rss.xml` : momentsPath(config, 'rss.xml');
}
