export const changeProjectDto = (
  dto: { projectId?: string } | { project?: string },
) => {
  if ("projectId" in dto) {
    const { projectId, ...rest } = dto;
    return {
      ...rest,
      ...(projectId && { project: projectId }),
    };
  }
  return dto;
};
