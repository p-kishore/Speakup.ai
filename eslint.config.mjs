import nextConfig from 'eslint-config-next'

const config = [
  ...nextConfig,
  {
    rules: {
      'react/no-unescaped-entities': 'off',
      '@next/next/no-img-element': 'off',
      // Resetting local UI when a step changes, and reading localStorage after mount,
      // are intentional. The rule flags both.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]

export default config
