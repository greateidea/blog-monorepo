import remote from ".";
import { proxyWUrl } from "../utils";

export const saveWAccessInfo = (pageId: string) => {
    return remote.get(proxyWUrl(`/w/access/save/${pageId}`))
        .catch((reason: any) => {
            if (import.meta.env.DEV) {
                console.log('[remote /access/save blog error]: ', reason);
            }
        });
}

export const likesHowMuch = (pageId: string) => {
    return remote.get(proxyWUrl(`/w/likes/howmuch/${pageId}`))
        .catch((reason: any) => {
            if (import.meta.env.DEV) {
                console.log('[remote /w/likes/howmuch blog error]: ', reason);
            }
        });
}

export const givemelike = (pageId: string) => {
    return remote.post(proxyWUrl(`/w/likes/givemelike`), { id: pageId})
        .catch((reason: any) => {
            if (import.meta.env.DEV) {
                console.log('[remote /w/likes/givemelike blog error]: ', reason);
            }
        });
}
