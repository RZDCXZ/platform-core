export const changeProjectDto = (dto: { projectId?: string }) => {
  return {
    ...dto,
    ...(dto.projectId && { project: dto.projectId }),
  };
};
