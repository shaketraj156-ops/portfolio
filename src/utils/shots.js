const file = (id) => `${id}.png`;

export const hasShot = (id) => Boolean(__PROJECT_SHOTS__[file(id)]);
export const shotUrl = (id) => `${import.meta.env.BASE_URL}projects/${__PROJECT_SHOTS__[file(id)]}`;
