# DevOps ETE — MCA523-5 (December 2026) — Roy Mathew

| Folder | Question | Contents |
|---|---|---|
| `cats-vs-dogs/app` | Q1(a), Q2(a) | Node.js Cats vs Dogs voting app, Dockerfile, tests |
| `cats-vs-dogs/k8s` | Q1(a), Q1(b) | Deployment, Service, ConfigMap, Secret, Job, CronJob |
| `cats-vs-dogs/helm/cats-vs-dogs` | Q1(b) | Helm chart |
| `.github/workflows/cats-vs-dogs-cicd.yml` | Q2(a) | CI/CD pipeline: build → test → publish → deploy to Kubernetes |
| `cats-vs-dogs/monitoring` | Q2(b) | Prometheus, alert rules, Alertmanager, Grafana dashboard (docker compose) |
| `nodejs-app` | Q3 | Node.js + MongoDB app, Dockerfile, docker-compose.yml |
| `.github/workflows/nodejs-app-ci.yml` | Q3 | GitHub Actions workflow: install, build, test, push image |

Docker Hub images:

- https://hub.docker.com/r/roymathewwww/cats-vs-dogs
- https://hub.docker.com/r/roymathewwww/devops-nodejs-app

## Pipeline secrets

`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, and `KUBE_CONFIG` (base64 kubeconfig of the target cluster).
