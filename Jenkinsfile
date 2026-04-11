pipeline {
  agent any

  environment {
    ARTIFACT_DIR = 'artifacts'
    REPORT_DIR = 'reports'
  }

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Tests') {
      parallel {
        stage('Frontend Unit Tests') {
          steps {
            sh 'mkdir -p "$REPORT_DIR" "$ARTIFACT_DIR"'
            dir('Front') {
              sh 'npm ci'
              sh 'CI=true npm test -- --watchAll=false --coverage | tee ../reports/frontend-tests.log'
            }
          }
          post {
            always {
              archiveArtifacts artifacts: 'reports/frontend-tests.log,Front/coverage/**', fingerprint: true, allowEmptyArchive: true
            }
          }
        }

        stage('Frontend E2E Tests') {
          steps {
            sh 'mkdir -p "$REPORT_DIR" "$ARTIFACT_DIR"'
            dir('Front') {
              sh 'npm ci'
              sh 'npx playwright install --with-deps chromium'
              sh 'npm run test:e2e -- --reporter=list 2>&1 | tee ../reports/frontend-e2e.log'
            }
          }
          post {
            always {
              archiveArtifacts artifacts: 'reports/frontend-e2e.log,Front/test-results/**', fingerprint: true, allowEmptyArchive: true
            }
          }
        }

        stage('Backend Checks') {
          steps {
            sh 'mkdir -p "$REPORT_DIR"'
            dir('Back') {
              sh 'npm ci'
              sh 'node --check server.js | tee ../reports/backend-check.log'
            }
          }
          post {
            always {
              archiveArtifacts artifacts: 'reports/backend-check.log', fingerprint: true, allowEmptyArchive: true
            }
          }
        }

        stage('Backend Negative Flow Tests') {
          steps {
            sh 'mkdir -p "$REPORT_DIR"'
            dir('Back') {
              sh 'npm ci'
              sh 'npm test -- --coverage 2>&1 | tee ../reports/backend-negative-tests.log'
            }
          }
          post {
            always {
              archiveArtifacts artifacts: 'reports/backend-negative-tests.log,Back/coverage/**', fingerprint: true, allowEmptyArchive: true
            }
          }
        }
      }
    }

    stage('Build / Package') {
      steps {
        sh 'mkdir -p "$ARTIFACT_DIR"'
        dir('Front') {
          sh 'npm run build'
        }
        sh '''
          tar -czf "$ARTIFACT_DIR/oracclum-release.tar.gz" \
            Front/build Back
        '''
        sh 'echo "BUILD_STATUS=SUCCESS" > "$REPORT_DIR/build-status.txt"'
      }
      post {
        failure {
          sh 'mkdir -p "$REPORT_DIR" && echo "BUILD_STATUS=FAILURE" > "$REPORT_DIR/build-status.txt"'
        }
        always {
          archiveArtifacts artifacts: 'artifacts/oracclum-release.tar.gz,reports/build-status.txt', fingerprint: true
        }
      }
    }

    stage('Deploy') {
      steps {
        sh 'bash scripts/deploy.sh'
      }
      post {
        success {
          echo 'Deploy concluído. Aplicação rodando em http://localhost'
        }
      }
    }

    stage('Notify') {
      steps {
        sh '''
          python3 scripts/notify.py \
            --status "${currentBuild.currentResult}" \
            --build-url "${env.BUILD_URL}" \
            --job-name "${env.JOB_NAME}"
        '''
      }
    }
  }

  post {
    always {
      echo "Pipeline finalizado com status: ${currentBuild.currentResult}"
    }
  }
}
