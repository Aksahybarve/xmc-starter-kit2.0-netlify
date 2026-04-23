import React, { JSX } from "react";
import { Link, LinkField, Text, TextField } from "@sitecore-content-sdk/nextjs";
import { ComponentProps } from "lib/component-props";
import { HubSpotForm } from "./HubSpotForm";

interface Item {
  url: {
    path: string;
    siteName: string;
  };
  field: {
    jsonValue: {
      value: string;
    };
  };
}

interface TitleProps extends ComponentProps {
  fields: {
    /**
     * The Integrated graphQL query result. This illustrates the way to access the context item datasource information.
     */
    data?: {
      datasource?: Item;
      contextItem?: Item;
    };
  };
}

interface ComponentContentProps {
  id?: string;
  styles?: string;
  children: React.ReactNode;
}

const ComponentContent = ({
  id,
  styles = "",
  children,
}: ComponentContentProps): JSX.Element => (
  <div className={`component title ${styles.trim()}`} id={id}>
    <div className="component-content">
      <div className="field-title">{children}</div>
    </div>
  </div>
);

export const Default = ({ params, fields, page }: TitleProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = params;
  const datasource = fields?.data?.datasource || fields?.data?.contextItem;
  const datasourceField: TextField = datasource?.field?.jsonValue as TextField;
  const contextField: TextField = page?.layout?.sitecore?.route?.fields
    ?.Title as TextField;
  const titleField: TextField = datasourceField || contextField;

  const link: LinkField = {
    value: {
      href: datasource?.url?.path,
      title:
        (titleField?.value ? String(titleField.value) : undefined) ||
        datasource?.field?.jsonValue?.value,
    },
  };

  const hasLink = Boolean(link?.value?.href);
  const hasText = Boolean(titleField?.value);
  const instanceKey = id ?? "title-default";

  return (
    <ComponentContent id={id} styles={styles}>
      {hasLink ? (
        <Link field={link}>
          {hasText && titleField ? (
            <Text field={titleField} />
          ) : (
            <span>{link.value.title ?? link.value.href}</span>
          )}
        </Link>
      ) : hasText && titleField ? (
        <Text field={titleField} />
      ) : null}
      <HubSpotForm instanceKey={instanceKey} />
    </ComponentContent>
  );
};
