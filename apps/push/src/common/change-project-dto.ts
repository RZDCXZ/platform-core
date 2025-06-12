export const changeProjectDto = (dto: { projectId?: string }) => {
  const { projectId, ...rest } = dto;
  return {
    ...rest,
    ...(projectId && { project: projectId }),
  };
};
