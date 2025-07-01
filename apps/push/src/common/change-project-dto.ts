export const changeProjectDto = (dto: {
  projectId?: string;
  providerId?: string;
}) => {
  const { projectId, providerId, ...rest } = dto;
  return {
    ...rest,
    ...(projectId && { project: projectId }),
    ...(providerId && { provider: providerId }),
  };
};
