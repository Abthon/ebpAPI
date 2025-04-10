import 'reflect-metadata';
import { applyDecorators } from '@nestjs/common';

export function ReferenceFieldFromDto<T>(dto: new () => T): PropertyDecorator {
  return (target: any, propertyKey: string | symbol) => {
    const sourceKey = propertyKey as string;

    const dtoProto = dto.prototype;

    // Copy class-validator metadata
    const validatorKeys = Reflect.getMetadataKeys(dtoProto, sourceKey);
    for (const key of validatorKeys) {
      const metadata = Reflect.getMetadata(key, dtoProto, sourceKey);
      Reflect.defineMetadata(key, metadata, target, sourceKey);
    }

    // Copy @ApiProperty() metadata (for @nestjs/swagger)
    const swaggerMeta = Reflect.getMetadata('swagger/apiModelProperties', dtoProto) || {};
    if (swaggerMeta[sourceKey]) {
      const apiMeta = swaggerMeta[sourceKey];
      Reflect.defineMetadata('swagger/apiModelProperties', {
        ...swaggerMeta,
        [sourceKey]: apiMeta,
      }, target);
    }

    // Add to swagger/apiModelPropertiesArray manually
    const existingArray = Reflect.getMetadata('swagger/apiModelPropertiesArray', target) || [];
    const sourceArray = Reflect.getMetadata('swagger/apiModelPropertiesArray', dtoProto) || [];

    const metaToCopy = sourceArray.find((prop) => prop.propertyKey === sourceKey);
    if (metaToCopy) {
      Reflect.defineMetadata('swagger/apiModelPropertiesArray', [
        ...existingArray,
        metaToCopy
      ], target);
    }
  };
}

// import { applyDecorators, Type } from '@nestjs/common';
// import { ApiProperty } from '@nestjs/swagger';
// import 'reflect-metadata';

// export function ReferenceFieldFromDto<T>(dto: Type<T>): PropertyDecorator {
//   return (target: any, propertyKey: string | symbol) => {
//     const field = propertyKey as keyof T;

//     const decorators: PropertyDecorator[] = [];

//     // Grab all metadata keys from the original field
//     const metadataKeys = Reflect.getMetadataKeys(dto.prototype, field as string);

//     for (const key of metadataKeys) {
//       const metadata = Reflect.getMetadata(key, dto.prototype, field as string);
//       if (metadata !== undefined) {
//         Reflect.defineMetadata(key, metadata, target, field as string);
//       }
//     }

//     // Swagger: apply @ApiProperty if defined
//     const apiProps = Reflect.getMetadata('swagger/apiModelProperties', dto.prototype);
//     if (apiProps?.[field as string]) {
//       decorators.push(ApiProperty(apiProps[field as string]));
//     }

//     applyDecorators(...decorators)(target, field as string);
//   };
// }
