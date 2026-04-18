# Licensed to the Apache Software Foundation (ASF) under one
# or more contributor license agreements. See the NOTICE file
# distributed with this work for additional information
# regarding copyright ownership. The ASF licenses this file
# to you under the Apache License, Version 2.0 (the
# "License"); you may not use this file except in compliance
# with the License. You may obtain a copy of the License at
#
# http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing,
# software distributed under the License is distributed on an
# "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
# KIND, either express or implied. See the License for the
# specific language governing permissions and limitations
# under the License.

FROM eclipse-temurin:21-jdk-jammy AS builder

WORKDIR /workspace

COPY . /workspace

RUN chmod +x gradlew && ./gradlew --no-daemon :custom:docker:prepareRailwayBundle

FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

RUN mkdir -p /app/plugins

COPY --from=builder /workspace/custom/docker/build/railway/fineract-provider.jar /app/fineract-provider.jar
COPY --from=builder /workspace/custom/docker/build/railway/plugins/ /app/plugins/

ENV FINERACT_SERVER_SSL_ENABLED=false
ENV JAVA_TOOL_OPTIONS="-Xmx1G -XX:MinRAMPercentage=25 -XX:MaxRAMPercentage=80 -XX:TieredStopAtLevel=1 -XX:+UseContainerSupport -XX:+UseStringDeduplication --add-exports=java.naming/com.sun.jndi.ldap=ALL-UNNAMED --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.lang.invoke=ALL-UNNAMED --add-opens=java.base/java.io=ALL-UNNAMED --add-opens=java.base/java.security=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.management/javax.management=ALL-UNNAMED --add-opens=java.naming/javax.naming=ALL-UNNAMED"

EXPOSE 8080

CMD ["sh", "-c", "export FINERACT_SERVER_PORT=${PORT:-8080}; exec java $JAVA_TOOL_OPTIONS -Dloader.path=/app/plugins -jar /app/fineract-provider.jar"]
