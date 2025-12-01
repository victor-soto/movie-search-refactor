// Mock implementation of chokidar for testing
export const watch = jest.fn().mockReturnValue({
  on: jest.fn().mockReturnThis(),
  close: jest.fn().mockResolvedValue(undefined),
});

export default {
  watch,
};
