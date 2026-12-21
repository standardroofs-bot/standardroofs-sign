module.exports = {
  apps: [
    {
      name: "standard-esign",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3030",
      cwd: "/var/www/standard-esign",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "900M",
      env: {
        NODE_ENV: "production",
        PORT: "3030",
      },
    },
  ],
};
