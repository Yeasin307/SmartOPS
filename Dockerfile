FROM bitnami/node:16.20.2 as build
WORKDIR /app

COPY . /app/

RUN npm install --legacy-peer-deps
RUN npm run build

FROM public.ecr.aws/nginx/nginx:stable-alpine as publish

COPY --from=build /app/build /etc/nginx/html
COPY --from=build /app/nginx.conf /etc/nginx/templates/nginx.conf.template

ARG ACCESS_PORT
ARG ENVIRONMENT
ARG AWS_REGION
ARG STAGE_NAME

ENV ENV=${ENVIRONMENT}
ENV STAGE=${STAGE_NAME}
ENV REGION=${AWS_REGION}
ENV PORT=${ACCESS_PORT}

CMD ["nginx", "-g", "daemon off;"]
EXPOSE ${ACCESS_PORT}